// MA3: elastic strain energy. Shared logic: content/ial-physics/lib/materials.ts.
import { defineTemplate } from "@/features/content/template";
import { ma3 } from "../../../lib/materials";

export default defineTemplate({
  id: "iph1-materials-elastic-strain-energy",
  subject: "ial-physics",
  paper: 1,
  topic: "materials",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA3: elastic strain energy",
  ...ma3
});
