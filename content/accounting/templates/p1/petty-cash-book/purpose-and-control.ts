// PC3: why keep a petty cash book, and how to control it. Shared logic: content/accounting/lib/petty.ts.
import { defineTemplate } from "@/features/content/template";
import { pc3 } from "../../../lib/petty";

export default defineTemplate({
  id: "ac1-petty-cash-book-purpose-and-control",
  subject: "accounting",
  paper: 1,
  topic: "petty-cash-book",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PC3: why keep a petty cash book, and how to control it",
  ...pc3
});
