// KI2: Maxwell–Boltzmann distribution facts, explaining the temperature effect, how a catalyst works. Shared logic: content/ial-chemistry/lib/kinetics.ts.
import { defineTemplate } from "@/features/content/template";
import { ki2 } from "../../../lib/kinetics";

export default defineTemplate({
  id: "ich2-kinetics-distributions-catalysts",
  subject: "ial-chemistry",
  paper: 2,
  topic: "kinetics-introduction",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "KI2: Maxwell–Boltzmann distribution facts, explaining the temperature effect, how a catalyst works",
  ...ki2
});
