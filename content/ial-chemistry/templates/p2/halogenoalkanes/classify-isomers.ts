// HA1: classify and name halogenoalkanes, count isomers, reactivity by bond enthalpy and carbocation stability. Shared logic: content/ial-chemistry/lib/halogenoalkanes.ts.
import { defineTemplate } from "@/features/content/template";
import { ha1 } from "../../../lib/halogenoalkanes";

export default defineTemplate({
  id: "ich2-halo-classify-isomers",
  subject: "ial-chemistry",
  paper: 2,
  topic: "halogenoalkanes",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HA1: classify and name halogenoalkanes, count isomers, reactivity by bond enthalpy and carbocation stability",
  ...ha1
});
