// TE3 internal energy, absolute zero and thermistors. Shared logic: content/ial-physics/lib/thermal5.ts.
import { defineTemplate } from "@/features/content/template";
import { te3 } from "../../../lib/thermal5";

export default defineTemplate({
  id: "iph5-thermal-energy-internal-energy",
  subject: "ial-physics",
  paper: 5,
  topic: "thermal-energy",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE3 internal energy, absolute zero and thermistors",
  ...te3
});
