// SH1 conditions and graphs of SHM. Shared logic: content/ial-physics/lib/shm5.ts.
import { defineTemplate } from "@/features/content/template";
import { sh1 } from "../../../lib/shm5";

export default defineTemplate({
  id: "iph5-simple-harmonic-motion-conditions-and-graphs",
  subject: "ial-physics",
  paper: 5,
  topic: "simple-harmonic-motion",
  specRefs: ["5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SH1 conditions and graphs of SHM",
  ...sh1
});
