// PP2 quarks, leptons and hadrons. Shared logic: content/ial-physics/lib/particles.ts.
import { defineTemplate } from "@/features/content/template";
import { pp2 } from "../../../lib/particles";

export default defineTemplate({
  id: "iph4-particle-physics-quarks-and-hadrons",
  subject: "ial-physics",
  paper: 4,
  topic: "particle-physics",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PP2 quarks, leptons and hadrons",
  ...pp2
});
