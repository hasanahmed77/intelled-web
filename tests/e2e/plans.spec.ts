import { expect, test } from "@playwright/test";
import { ADMIN_USER, FREE_USER, adminClient, signIn } from "./helpers";

// One paid plan (2026-12-15) and the admin fence.

test("pricing shows Free and one paid plan, Essential at 299", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByTestId("plan-free")).toBeVisible();
  const paid = page.getByTestId("plan-paid");
  await expect(paid).toHaveCount(1);
  await expect(paid).toContainText("Essential");
  await expect(paid).toContainText("৳299");
  await expect(page.locator("main")).not.toContainText("Scholar");
  await expect(page.locator("main")).not.toContainText("Focus");
});

test("visitors and students are turned away from admin pages; admins get in", async ({ page }) => {
  await page.goto("/admin/payments");
  await expect(page).toHaveURL(/\/auth\/sign-in\?redirect=%2Fadmin%2Fpayments/);

  await signIn(page);
  for (const path of ["/admin", "/admin/payments", "/admin/promoters", "/admin/review"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/$/);
  }

  await page.context().clearCookies();
  await signIn(page, "/admin/payments", ADMIN_USER);
  await expect(page).toHaveURL(/\/admin\/payments/);
});

test("a student pays with bKash and the request reaches the admin queue", async ({ page }) => {
  const transactionId = `E2E${Date.now()}`;
  await signIn(page, "/billing/manual", FREE_USER);
  await expect(page.locator("main")).toContainText("৳299");
  await expect(page.getByTestId("bkash-number")).toHaveText("01700000000");
  await expect(page.getByTestId("payment-qr")).toHaveAttribute("src", /bkash-qr-299/);

  await page.locator('input[name="payerNumber"]').fill("01811111111");
  await page.locator('input[name="transactionId"]').fill(transactionId);
  await page.getByRole("button", { name: "Submit payment" }).click();
  await expect(page.getByTestId("payment-submitted")).toContainText("Payment received");

  // one payment at a time: coming back shows the payment being checked, not the form
  await page.goto("/billing/manual");
  await expect(page.getByTestId("payment-submitted")).toContainText(transactionId);
  await expect(page.locator('input[name="transactionId"]')).toHaveCount(0);

  await page.context().clearCookies();
  await signIn(page, "/admin/payments", ADMIN_USER);
  await expect(page.locator("main")).toContainText(transactionId);

  // leave the queue as it was
  const { error } = await adminClient().from("manual_payment_requests").delete().eq("transaction_id", transactionId);
  expect(error).toBeNull();
});

test("a promoter's link takes ৳50 off, and approving the payment earns them 20%", async ({ page }) => {
  const code = `E2E${Date.now().toString(36).toUpperCase()}`;
  const transactionId = `PROMO${Date.now()}`;
  const db = adminClient();
  const card = page.getByTestId(`promoter-${code}`);
  try {
    await signIn(page, "/admin/promoters", ADMIN_USER);
    await page.locator('input[name="name"]').fill("E2E Promoter");
    await page.locator('input[name="code"]').fill(code.toLowerCase());
    await page.getByRole("button", { name: "Add promoter" }).click();
    await expect(card).toContainText("E2E Promoter");

    // the link remembers the code through sign-in
    await page.context().clearCookies();
    await page.goto(`/?ref=${code}`);
    await expect.poll(async () => (await page.context().cookies()).find((c) => c.name === "ref")?.value).toBe(code);
    await signIn(page, "/billing/manual", FREE_USER);
    await expect(page.getByTestId("code-applied")).toContainText(`${code}: ৳50 off`);
    await expect(page.getByTestId("checkout-price")).toContainText("৳249");
    // the amount is locked inside each QR, so it must be the ৳249 one
    await expect(page.getByTestId("payment-qr")).toHaveAttribute("src", /bkash-qr-249/);

    await page.locator('input[name="payerNumber"]').fill("01822222222");
    await page.locator('input[name="transactionId"]').fill(transactionId);
    await page.getByRole("button", { name: "Submit payment" }).click();
    await expect(page.getByTestId("payment-submitted")).toContainText("৳249");

    await page.context().clearCookies();
    await signIn(page, "/admin/payments", ADMIN_USER);
    const request = page.locator(".card", { hasText: transactionId }).filter({ hasText: "Approval note" });
    await expect(request).toContainText(`Code: ${code}`);
    await request.getByRole("button", { name: "Approve and activate" }).click();
    await expect(page).toHaveURL(/status=approved/);

    await page.goto("/admin/promoters");
    await expect(card).toContainText("You owe৳50");
    await card.getByRole("button", { name: "Record payment" }).click();
    await expect(card).toContainText("You owe৳0");

    // a second payment is full price, and typing the code says why
    await page.context().clearCookies();
    await signIn(page, "/billing/manual", FREE_USER);
    await expect(page.getByTestId("checkout-price")).toHaveText("৳299");
    await page.locator("#code").fill(code);
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "first payment" })).toBeVisible();
  } finally {
    // leave the database as it was, and the student on Free
    const { data: promoter } = await db.from("promoters").select("id").eq("code", code).maybeSingle();
    const { data: payment } = await db.from("manual_payment_requests").delete().eq("transaction_id", transactionId).select("user_id").maybeSingle();
    if (promoter) {
      await db.from("promoter_commissions").delete().eq("promoter_id", promoter.id);
      await db.from("promoter_payouts").delete().eq("promoter_id", promoter.id);
      await db.from("promoters").delete().eq("id", promoter.id);
    }
    if (payment) await db.from("user_subscriptions").update({ plan_id: "free", period_start: null, period_end: null }).eq("user_id", payment.user_id);
  }
});
