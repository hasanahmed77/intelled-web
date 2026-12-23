// VP1: scalars and vectors. Shared logic: content/ial-physics/lib/vectors.ts.
import { defineTemplate } from "@/features/content/template";
import { vp1 } from "../../../lib/vectors";

export default defineTemplate({
  id: "iph1-vectors-and-projectiles-scalars-and-vectors",
  subject: "ial-physics",
  paper: 1,
  topic: "vectors-and-projectiles",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VP1: scalars and vectors",
  ...vp1
});
