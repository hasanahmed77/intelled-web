// RS2 damping. Shared logic: content/ial-physics/lib/shm5.ts.
import { defineTemplate } from "@/features/content/template";
import { rs2 } from "../../../lib/shm5";

export default defineTemplate({
  id: "iph5-resonance-and-damping-damping",
  subject: "ial-physics",
  paper: 5,
  topic: "resonance-and-damping",
  specRefs: ["5F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RS2 damping",
  ...rs2
});
