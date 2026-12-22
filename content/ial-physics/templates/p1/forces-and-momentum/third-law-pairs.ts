// FM2: Newton's third law pairs. Shared logic: content/ial-physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fm2 } from "../../../lib/forces";

export default defineTemplate({
  id: "iph1-forces-and-momentum-third-law-pairs",
  subject: "ial-physics",
  paper: 1,
  topic: "forces-and-momentum",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FM2: Newton's third law pairs",
  ...fm2
});
