// ST1 black bodies, Stefan-Boltzmann and Wien. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { st1 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-stars-black-body-radiation",
  subject: "ial-physics",
  paper: 5,
  topic: "stars",
  specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ST1 black bodies, Stefan-Boltzmann and Wien",
  ...st1
});
