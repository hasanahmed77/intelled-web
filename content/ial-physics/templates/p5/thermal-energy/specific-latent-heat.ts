// TE2 specific latent heat. Shared logic: content/ial-physics/lib/thermal5.ts.
import { defineTemplate } from "@/features/content/template";
import { te2 } from "../../../lib/thermal5";

export default defineTemplate({
  id: "iph5-thermal-energy-specific-latent-heat",
  subject: "ial-physics",
  paper: 5,
  topic: "thermal-energy",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE2 specific latent heat",
  ...te2
});
