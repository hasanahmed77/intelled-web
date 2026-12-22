// PC2: write up the petty cash book. Shared logic: content/accounting/lib/petty.ts.
import { defineTemplate } from "@/features/content/template";
import { pc2 } from "../../../lib/petty";

export default defineTemplate({
  id: "ac1-petty-cash-book-writing-up",
  subject: "accounting",
  paper: 1,
  topic: "petty-cash-book",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PC2: write up the petty cash book",
  ...pc2
});
