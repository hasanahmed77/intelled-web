// KN3: determining g with light gates (core practical 1). Shared logic: content/ial-physics/lib/kinematics.ts.
import { defineTemplate } from "@/features/content/template";
import { kn3 } from "../../../lib/kinematics";

export default defineTemplate({
  id: "iph1-kinematics-free-fall",
  subject: "ial-physics",
  paper: 1,
  topic: "kinematics",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "KN3: determining g with light gates (core practical 1)",
  ...kn3
});
