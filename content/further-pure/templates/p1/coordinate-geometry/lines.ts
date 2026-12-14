// CG2: the equation of a line through two points; unknowns on a line (pattern catalogue: coordinate-geometry.md). Shared logic: content/further-pure/lib/coordinates.ts.
import { defineTemplate } from "@/features/content/template";
import { cg2 } from "../../../lib/coordinates";

export default defineTemplate({
  id: "fp1-coordinate-geometry-lines",
  subject: "further-pure",
  paper: 1,
  topic: "coordinate-geometry",
  specRefs: ["8C", "8D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CG2: the equation of a line through two points; unknowns on a line",
  ...cg2
});
