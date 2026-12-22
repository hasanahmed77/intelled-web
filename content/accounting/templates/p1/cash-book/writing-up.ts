// CB1: write up the cash book. Shared logic: content/accounting/lib/cashbook.ts.
import { defineTemplate } from "@/features/content/template";
import { cb1 } from "../../../lib/cashbook";

export default defineTemplate({
  id: "ac1-cash-book-writing-up",
  subject: "accounting",
  paper: 1,
  topic: "cash-book",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CB1: write up the cash book",
  ...cb1
});
