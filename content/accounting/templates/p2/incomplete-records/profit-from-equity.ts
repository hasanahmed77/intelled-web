// IR1: profit from equity. Shared logic: content/accounting/lib/incomplete.ts.
import { defineTemplate } from "@/features/content/template";
import { ir1 } from "../../../lib/incomplete";

export default defineTemplate({
  id: "ac2-incomplete-records-profit-from-equity",
  subject: "accounting",
  paper: 2,
  topic: "incomplete-records",
  specRefs: ["4H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IR1: profit from equity",
  ...ir1
});
