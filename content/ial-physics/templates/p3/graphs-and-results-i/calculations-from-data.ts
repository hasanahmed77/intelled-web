// GR1: calculations from measured data. Shared logic: content/ial-physics/lib/practical1.ts.
import { defineTemplate } from "@/features/content/template";
import { gr1u3 } from "../../../lib/practical1";

export default defineTemplate({
  id: "iph3-graphs-and-results-i-calculations-from-data",
  subject: "ial-physics",
  paper: 3,
  topic: "graphs-and-results-i",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GR1: calculations from measured data",
  ...gr1u3
});
