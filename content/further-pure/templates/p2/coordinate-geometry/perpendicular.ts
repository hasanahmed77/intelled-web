// CG4: perpendicular lines through a point (pattern catalogue: coordinate-geometry.md). Shared logic: content/further-pure/lib/coordinates.ts.
import { defineTemplate } from "@/features/content/template";
import { cg4 } from "../../../lib/coordinates";

export default defineTemplate({
  id: "fp2-coordinate-geometry-perpendicular",
  subject: "further-pure",
  paper: 2,
  topic: "coordinate-geometry",
  specRefs: ["8C", "8D", "8E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CG4: perpendicular lines through a point",
  ...cg4
});
