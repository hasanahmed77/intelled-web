// MA2: stress, strain and the Young modulus. Shared logic: content/ial-physics/lib/materials.ts.
import { defineTemplate } from "@/features/content/template";
import { ma2 } from "../../../lib/materials";

export default defineTemplate({
  id: "iph1-materials-young-modulus",
  subject: "ial-physics",
  paper: 1,
  topic: "materials",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA2: stress, strain and the Young modulus",
  ...ma2
});
