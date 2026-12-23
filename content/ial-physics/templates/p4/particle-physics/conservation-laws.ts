// PP3 conservation laws. Shared logic: content/ial-physics/lib/particles.ts.
import { defineTemplate } from "@/features/content/template";
import { pp3 } from "../../../lib/particles";

export default defineTemplate({
  id: "iph4-particle-physics-conservation-laws",
  subject: "ial-physics",
  paper: 4,
  topic: "particle-physics",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PP3 conservation laws",
  ...pp3
});
