// CG5: areas, and a point from a condition (pattern catalogue: coordinate-geometry.md). Shared logic: content/further-pure/lib/coordinates.ts.
import { defineTemplate } from "@/features/content/template";
import { cg5 } from "../../../lib/coordinates";

export default defineTemplate({
  id: "fp2-coordinate-geometry-areas-and-points",
  subject: "further-pure",
  paper: 2,
  topic: "coordinate-geometry",
  specRefs: ["8A", "8D", "8E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CG5: areas, and a point from a condition",
  ...cg5
});
