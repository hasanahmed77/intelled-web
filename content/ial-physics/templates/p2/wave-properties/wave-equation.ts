// WP1: v = fλ and oscilloscope traces. Shared logic: content/ial-physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wp1 } from "../../../lib/waves";

export default defineTemplate({
  id: "iph2-wave-properties-wave-equation",
  subject: "ial-physics",
  paper: 2,
  topic: "wave-properties",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WP1: v = fλ and oscilloscope traces",
  ...wp1
});
