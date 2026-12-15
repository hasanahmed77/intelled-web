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
  for (const path of ["/admin", "/admin/payments", "/admin/review"]) {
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
