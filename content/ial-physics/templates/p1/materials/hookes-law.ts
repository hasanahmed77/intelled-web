// MA1: Hooke's law, stiffness, springs in series and parallel. Shared logic: content/ial-physics/lib/materials.ts.
import { defineTemplate } from "@/features/content/template";
import { ma1 } from "../../../lib/materials";

export default defineTemplate({
  id: "iph1-materials-hookes-law",
  subject: "ial-physics",
  paper: 1,
  topic: "materials",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA1: Hooke's law, stiffness, springs in series and parallel",
  ...ma1
});
