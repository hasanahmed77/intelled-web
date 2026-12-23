// DB1: which book of original entry?. Shared logic: content/accounting/lib/daybooks.ts.
import { defineTemplate } from "@/features/content/template";
import { db1 } from "../../../lib/daybooks";

export default defineTemplate({
  id: "ac1-day-books-which-book",
  subject: "accounting",
  paper: 1,
  topic: "day-books",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DB1: which book of original entry?",
  ...db1
});
