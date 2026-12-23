// TE1 specific heat capacity. Shared logic: content/ial-physics/lib/thermal5.ts.
import { defineTemplate } from "@/features/content/template";
import { te1 } from "../../../lib/thermal5";

export default defineTemplate({
  id: "iph5-thermal-energy-specific-heat-capacity",
  subject: "ial-physics",
  paper: 5,
  topic: "thermal-energy",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE1 specific heat capacity",
  ...te1
});
