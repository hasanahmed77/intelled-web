// PP4 relativistic lifetime. Shared logic: content/ial-physics/lib/particles.ts.
import { defineTemplate } from "@/features/content/template";
import { pp4 } from "../../../lib/particles";

export default defineTemplate({
  id: "iph4-particle-physics-relativistic-lifetime",
  subject: "ial-physics",
  paper: 4,
  topic: "particle-physics",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PP4 relativistic lifetime",
  ...pp4
});
