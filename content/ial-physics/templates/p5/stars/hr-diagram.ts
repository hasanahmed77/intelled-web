// ST3 Hertzsprung-Russell diagram and stellar evolution. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { st3 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-stars-hr-diagram",
  subject: "ial-physics",
  paper: 5,
  topic: "stars",
  specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ST3 Hertzsprung-Russell diagram and stellar evolution",
  ...st3
});
