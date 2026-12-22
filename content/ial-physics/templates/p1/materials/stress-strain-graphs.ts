// MA4: points on stress-strain graphs, elastic and plastic deformation. Shared logic: content/ial-physics/lib/materials.ts.
import { defineTemplate } from "@/features/content/template";
import { ma4 } from "../../../lib/materials";

export default defineTemplate({
  id: "iph1-materials-stress-strain-graphs",
  subject: "ial-physics",
  paper: 1,
  topic: "materials",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA4: points on stress-strain graphs, elastic and plastic deformation",
  ...ma4
});
