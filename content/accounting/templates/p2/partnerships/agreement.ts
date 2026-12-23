// PA1: the agreement. Shared logic: content/accounting/lib/partners.ts.
import { defineTemplate } from "@/features/content/template";
import { pa1 } from "../../../lib/partners";

export default defineTemplate({
  id: "ac2-partnerships-agreement",
  subject: "accounting",
  paper: 2,
  topic: "partnerships",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PA1: the agreement",
  ...pa1
});
