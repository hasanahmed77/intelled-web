// CM2 centripetal force. Shared logic: content/ial-physics/lib/circular.ts.
import { defineTemplate } from "@/features/content/template";
import { cm2 } from "../../../lib/circular";

export default defineTemplate({
  id: "iph4-circular-motion-centripetal-force",
  subject: "ial-physics",
  paper: 4,
  topic: "circular-motion",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CM2 centripetal force",
  ...cm2
});
