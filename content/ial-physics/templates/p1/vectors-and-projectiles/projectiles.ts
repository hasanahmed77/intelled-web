// VP3: horizontal and angled projectiles. Shared logic: content/ial-physics/lib/vectors.ts.
import { defineTemplate } from "@/features/content/template";
import { vp3 } from "../../../lib/vectors";

export default defineTemplate({
  id: "iph1-vectors-and-projectiles-projectiles",
  subject: "ial-physics",
  paper: 1,
  topic: "vectors-and-projectiles",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VP3: horizontal and angled projectiles",
  ...vp3
});
