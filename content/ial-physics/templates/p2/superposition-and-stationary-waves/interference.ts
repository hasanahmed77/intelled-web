// SS1: coherence, path and phase difference, maxima and minima. Shared logic: content/ial-physics/lib/superposition.ts.
import { defineTemplate } from "@/features/content/template";
import { ss1 } from "../../../lib/superposition";

export default defineTemplate({
  id: "iph2-superposition-and-stationary-waves-interference",
  subject: "ial-physics",
  paper: 2,
  topic: "superposition-and-stationary-waves",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SS1: coherence, path and phase difference, maxima and minima",
  ...ss1
});
