// IR3: statements from incomplete records. Shared logic: content/accounting/lib/incomplete.ts.
import { defineTemplate } from "@/features/content/template";
import { ir3 } from "../../../lib/incomplete";

export default defineTemplate({
  id: "ac2-incomplete-records-statements",
  subject: "accounting",
  paper: 2,
  topic: "incomplete-records",
  specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IR3: statements from incomplete records",
  ...ir3
});
