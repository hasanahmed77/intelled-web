// OS1: Grignard formula and dry ether, reagent for a target acid or alcohol, reagents for a step, overall yield. Shared logic: content/ial-chemistry/lib/synthesis.ts.
import { defineTemplate } from "@/features/content/template";
import { os1 } from "../../../lib/synthesis";

export default defineTemplate({
  id: "ich5-synth-routes",
  subject: "ial-chemistry",
  paper: 5,
  topic: "organic-synthesis",
  specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OS1: Grignard formula and dry ether, reagent for a target acid or alcohol, reagents for a step, overall yield",
  ...os1
});
