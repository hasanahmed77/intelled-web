// HA3: conditions for elimination, number of alkenes formed, substitution versus elimination products. Shared logic: content/ial-chemistry/lib/halogenoalkanes.ts.
import { defineTemplate } from "@/features/content/template";
import { ha3 } from "../../../lib/halogenoalkanes";

export default defineTemplate({
  id: "ich2-halo-elimination",
  subject: "ial-chemistry",
  paper: 2,
  topic: "halogenoalkanes",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HA3: conditions for elimination, number of alkenes formed, substitution versus elimination products",
  ...ha3
});
