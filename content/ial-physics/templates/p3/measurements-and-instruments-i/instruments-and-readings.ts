// MS2: resolution, micrometer readings, zero error. Shared logic: content/ial-physics/lib/practical1.ts.
import { defineTemplate } from "@/features/content/template";
import { ms2u3 } from "../../../lib/practical1";

export default defineTemplate({
  id: "iph3-measurements-and-instruments-i-instruments-and-readings",
  subject: "ial-physics",
  paper: 3,
  topic: "measurements-and-instruments-i",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS2: resolution, micrometer readings, zero error",
  ...ms2u3
});
