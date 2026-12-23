// MS4: hazards, precautions and repeat readings. Shared logic: content/ial-physics/lib/practical1.ts.
import { defineTemplate } from "@/features/content/template";
import { ms4u3 } from "../../../lib/practical1";

export default defineTemplate({
  id: "iph3-measurements-and-instruments-i-safety-and-repeats",
  subject: "ial-physics",
  paper: 3,
  topic: "measurements-and-instruments-i",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS4: hazards, precautions and repeat readings",
  ...ms4u3
});
