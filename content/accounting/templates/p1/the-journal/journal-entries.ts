// JO2: write journal entries. Shared logic: content/accounting/lib/journal.ts.
import { defineTemplate } from "@/features/content/template";
import { jo2 } from "../../../lib/journal";

export default defineTemplate({
  id: "ac1-the-journal-journal-entries",
  subject: "accounting",
  paper: 1,
  topic: "the-journal",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "JO2: write journal entries",
  ...jo2
});
