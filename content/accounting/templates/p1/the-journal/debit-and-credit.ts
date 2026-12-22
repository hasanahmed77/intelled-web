// JO1: debit which, credit which?. Shared logic: content/accounting/lib/journal.ts.
import { defineTemplate } from "@/features/content/template";
import { jo1 } from "../../../lib/journal";

export default defineTemplate({
  id: "ac1-the-journal-debit-and-credit",
  subject: "accounting",
  paper: 1,
  topic: "the-journal",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "JO1: debit which, credit which?",
  ...jo1
});
