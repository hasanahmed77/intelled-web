// KN2: velocity-time and displacement-time graphs. Shared logic: content/ial-physics/lib/kinematics.ts.
import { defineTemplate } from "@/features/content/template";
import { kn2 } from "../../../lib/kinematics";

export default defineTemplate({
  id: "iph1-kinematics-motion-graphs",
  subject: "ial-physics",
  paper: 1,
  topic: "kinematics",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "KN2: velocity-time and displacement-time graphs",
  ...kn2
});
