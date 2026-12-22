// PT3: hazards of common reagents, matching precautions, why eye protection alone isn't a precaution. Shared logic: content/ial-chemistry/lib/prep1.ts.
import { defineTemplate } from "@/features/content/template";
import { pt3 } from "../../../lib/prep1";

export default defineTemplate({
  id: "ich3-prep-hazards",
  subject: "ial-chemistry",
  paper: 3,
  topic: "preparations-i",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT3: hazards of common reagents, matching precautions, why eye protection alone isn't a precaution",
  ...pt3
});
