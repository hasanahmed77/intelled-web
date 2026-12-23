// PP1 mass-energy, MeV and GeV. Shared logic: content/ial-physics/lib/particles.ts.
import { defineTemplate } from "@/features/content/template";
import { pp1 } from "../../../lib/particles";

export default defineTemplate({
  id: "iph4-particle-physics-mass-energy",
  subject: "ial-physics",
  paper: 4,
  topic: "particle-physics",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PP1 mass-energy, MeV and GeV",
  ...pp1
});
