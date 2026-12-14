// TD2: area of a triangle, including the ambiguous case (pattern catalogue: triangles-and-3d.md). Shared logic: content/further-pure/lib/triangles.ts.
import { defineTemplate } from "@/features/content/template";
import { td2 } from "../../../lib/triangles";

export default defineTemplate({
  id: "fp1-triangles-and-3d-areas",
  subject: "further-pure",
  paper: 1,
  topic: "triangles-and-3d",
  specRefs: ["10D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TD2: area of a triangle, including the ambiguous case",
  ...td2
});
