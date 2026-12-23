// SH2 mass-spring and pendulum. Shared logic: content/ial-physics/lib/shm5.ts.
import { defineTemplate } from "@/features/content/template";
import { sh2 } from "../../../lib/shm5";

export default defineTemplate({
  id: "iph5-simple-harmonic-motion-mass-spring-and-pendulum",
  subject: "ial-physics",
  paper: 5,
  topic: "simple-harmonic-motion",
  specRefs: ["5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SH2 mass-spring and pendulum",
  ...sh2
});
