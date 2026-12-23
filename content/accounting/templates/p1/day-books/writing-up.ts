// DB2: write up the day books. Shared logic: content/accounting/lib/daybooks.ts.
import { defineTemplate } from "@/features/content/template";
import { db2 } from "../../../lib/daybooks";

export default defineTemplate({
  id: "ac1-day-books-writing-up",
  subject: "accounting",
  paper: 1,
  topic: "day-books",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DB2: write up the day books",
  ...db2
});
