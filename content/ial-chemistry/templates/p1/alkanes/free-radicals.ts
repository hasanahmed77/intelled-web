// AK2: free radical substitution: conditions, radicals, initiation, propagation, termination. Shared logic: content/ial-chemistry/lib/alkanes.ts.
import { defineTemplate } from "@/features/content/template";
import { ak2 } from "../../../lib/alkanes";

export default defineTemplate({
  id: "ich1-alkanes-free-radicals",
  subject: "ial-chemistry",
  paper: 1,
  topic: "alkanes",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AK2: free radical substitution: conditions, radicals, initiation, propagation, termination",
  ...ak2
});
