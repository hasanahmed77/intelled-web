// MA1: inventories and costs. Shared logic: content/accounting/lib/manufacturing.ts.
import { defineTemplate } from "@/features/content/template";
import { ma1 } from "../../../lib/manufacturing";

export default defineTemplate({
  id: "ac2-manufacturing-accounts-inventories-and-costs",
  subject: "accounting",
  paper: 2,
  topic: "manufacturing-accounts",
  specRefs: ["4N","4O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA1: inventories and costs",
  ...ma1
});
