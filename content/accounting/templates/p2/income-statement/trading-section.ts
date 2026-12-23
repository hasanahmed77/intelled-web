// IS1: trading section. Shared logic: content/accounting/lib/final.ts.
import { defineTemplate } from "@/features/content/template";
import { is1 } from "../../../lib/final";

export default defineTemplate({
  id: "ac2-income-statement-trading-section",
  subject: "accounting",
  paper: 2,
  topic: "income-statement",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS1: trading section",
  ...is1
});
