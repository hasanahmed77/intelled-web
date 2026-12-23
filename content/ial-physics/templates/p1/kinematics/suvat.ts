// KN1: equations of uniformly accelerated motion. Shared logic: content/ial-physics/lib/kinematics.ts.
import { defineTemplate } from "@/features/content/template";
import { kn1 } from "../../../lib/kinematics";

export default defineTemplate({
  id: "iph1-kinematics-suvat",
  subject: "ial-physics",
  paper: 1,
  topic: "kinematics",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "KN1: equations of uniformly accelerated motion",
  ...kn1
});
