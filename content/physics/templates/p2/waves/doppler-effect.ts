// WV4: the Doppler effect (pattern catalogue: waves.md). Shared logic: content/physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wv4 } from "../../../lib/waves";

export default defineTemplate({
  id: "ph2-waves-doppler-effect",
  subject: "physics",
  paper: 2,
  topic: "waves",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WV4: the Doppler effect",
  ...wv4
});
