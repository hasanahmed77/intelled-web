// AP1: appropriation account. Shared logic: content/accounting/lib/partners.ts.
import { defineTemplate } from "@/features/content/template";
import { ap1 } from "../../../lib/partners";

export default defineTemplate({
  id: "ac2-partners-accounts-appropriation-account",
  subject: "accounting",
  paper: 2,
  topic: "partners-accounts",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP1: appropriation account",
  ...ap1
});
