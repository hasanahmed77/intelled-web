// WP3: amplitude, wavelength and phase difference. Shared logic: content/ial-physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wp3 } from "../../../lib/waves";

export default defineTemplate({
  id: "iph2-wave-properties-wave-graphs-and-phase",
  subject: "ial-physics",
  paper: 2,
  topic: "wave-properties",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP3: amplitude, wavelength and phase difference",
  ...wp3
});
