"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminUser } from "@/features/auth/server";
import { readReviewSnapshot, recordDecision, reviewEnabled } from "@/features/content/review";

const schema = z.object({
  subject: z.string().regex(/^[a-z0-9-]+$/),
  templateId: z.string().min(1),
  decision: z.enum(["approved", "rejected"]),
  note: z.string().max(2000)
});

export async function reviewTemplateAction(formData: FormData) {
  const user = await requireAdminUser("/admin/review");
  if (!reviewEnabled()) redirect("/");

  const parsed = schema.safeParse({
    subject: formData.get("subject"),
    templateId: formData.get("templateId"),
    decision: formData.get("decision"),
    note: String(formData.get("note") ?? "").trim()
  });
  if (!parsed.success) redirect("/admin/review?error=invalid");
  const { subject, templateId, decision, note } = parsed.data;
  if (decision === "rejected" && !note) {
    redirect(`/admin/review?template=${encodeURIComponent(templateId)}&error=note-required`);
  }

  // only templates the snapshot knows about, by their recorded file
  const template = readReviewSnapshot(subject)?.templates.find((t) => t.id === templateId);
  if (!template) redirect("/admin/review?error=unknown-template");

  recordDecision(subject, template.file, { templateId, decision, note, reviewer: user.email ?? "unknown" });
  redirect(`/admin/review?template=${encodeURIComponent(templateId)}&saved=${decision}`);
}
