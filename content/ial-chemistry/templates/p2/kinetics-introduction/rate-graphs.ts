// KI1: rate from a straight line, gradient of a given tangent, how a changed condition alters the curve. Shared logic: content/ial-chemistry/lib/kinetics.ts.
import { defineTemplate } from "@/features/content/template";
import { ki1 } from "../../../lib/kinetics";

export default defineTemplate({
  id: "ich2-kinetics-rate-graphs",
  subject: "ial-chemistry",
  paper: 2,
  topic: "kinetics-introduction",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "KI1: rate from a straight line, gradient of a given tangent, how a changed condition alters the curve",
  ...ki1
});
