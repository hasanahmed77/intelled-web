// TA1: d-block ions with sodium hydroxide and ammonia, deprotonation and ligand exchange, formulae of copper species. Shared logic: content/ial-chemistry/lib/qual2.ts.
import { defineTemplate } from "@/features/content/template";
import { ta1 } from "../../../lib/qual2";

export default defineTemplate({
  id: "ich6-qual-ion-tests",
  subject: "ial-chemistry",
  paper: 6,
  topic: "qualitative-tests-ii",
  specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TA1: d-block ions with sodium hydroxide and ammonia, deprotonation and ligand exchange, formulae of copper species",
  ...ta1
});
