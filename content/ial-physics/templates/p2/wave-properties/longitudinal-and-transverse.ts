// WP2: longitudinal and transverse waves, compressions. Shared logic: content/ial-physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wp2 } from "../../../lib/waves";

export default defineTemplate({
  id: "iph2-wave-properties-longitudinal-and-transverse",
  subject: "ial-physics",
  paper: 2,
  topic: "wave-properties",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP2: longitudinal and transverse waves, compressions",
  ...wp2
});
