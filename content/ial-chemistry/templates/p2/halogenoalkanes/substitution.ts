// HA2: reagents and conditions, products of substitution, excess ammonia and a sealed tube, SN1/SN2 mechanism features. Shared logic: content/ial-chemistry/lib/halogenoalkanes.ts.
import { defineTemplate } from "@/features/content/template";
import { ha2 } from "../../../lib/halogenoalkanes";

export default defineTemplate({
  id: "ich2-halo-substitution",
  subject: "ial-chemistry",
  paper: 2,
  topic: "halogenoalkanes",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HA2: reagents and conditions, products of substitution, excess ammonia and a sealed tube, SN1/SN2 mechanism features",
  ...ha2
});
