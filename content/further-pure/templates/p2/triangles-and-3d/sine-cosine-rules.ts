// TD1: sine and cosine rules, the ambiguous case, the cosine rule as a quadratic (pattern catalogue: triangles-and-3d.md). Shared logic: content/further-pure/lib/triangles.ts.
import { defineTemplate } from "@/features/content/template";
import { td1 } from "../../../lib/triangles";

export default defineTemplate({
  id: "fp2-triangles-and-3d-sine-cosine-rules",
  subject: "further-pure",
  paper: 2,
  topic: "triangles-and-3d",
  specRefs: ["10D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TD1: sine and cosine rules, the ambiguous case, the cosine rule as a quadratic",
  ...td1
});
