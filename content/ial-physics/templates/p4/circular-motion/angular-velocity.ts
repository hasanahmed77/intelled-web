// CM1 radians and angular velocity. Shared logic: content/ial-physics/lib/circular.ts.
import { defineTemplate } from "@/features/content/template";
import { cm1 } from "../../../lib/circular";

export default defineTemplate({
  id: "iph4-circular-motion-angular-velocity",
  subject: "ial-physics",
  paper: 4,
  topic: "circular-motion",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CM1 radians and angular velocity",
  ...cm1
});
