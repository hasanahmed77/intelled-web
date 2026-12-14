// TD3: lengths and angles in cuboids and pyramids (pattern catalogue: triangles-and-3d.md). Shared logic: content/further-pure/lib/triangles.ts.
import { defineTemplate } from "@/features/content/template";
import { td3 } from "../../../lib/triangles";

export default defineTemplate({
  id: "fp2-triangles-and-3d-three-d",
  subject: "further-pure",
  paper: 2,
  topic: "triangles-and-3d",
  specRefs: ["10C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TD3: lengths and angles in cuboids and pyramids",
  ...td3
});
