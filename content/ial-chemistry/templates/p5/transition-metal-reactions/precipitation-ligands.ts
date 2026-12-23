// TR2: ions from hydroxide and ammonia observations, deprotonation versus ligand exchange, formula of the complex in excess ammonia, chelation. Shared logic: content/ial-chemistry/lib/trx.ts.
import { defineTemplate } from "@/features/content/template";
import { tr2 } from "../../../lib/trx";

export default defineTemplate({
  id: "ich5-trx-precipitation-ligands",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-reactions",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR2: ions from hydroxide and ammonia observations, deprotonation versus ligand exchange, formula of the complex in excess ammonia, chelation",
  ...tr2
});
