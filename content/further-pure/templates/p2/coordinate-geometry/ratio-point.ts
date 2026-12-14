// CG3: the point dividing a line in a ratio (pattern catalogue: coordinate-geometry.md). Shared logic: content/further-pure/lib/coordinates.ts.
import { defineTemplate } from "@/features/content/template";
import { cg3 } from "../../../lib/coordinates";

export default defineTemplate({
  id: "fp2-coordinate-geometry-ratio-point",
  subject: "further-pure",
  paper: 2,
  topic: "coordinate-geometry",
  specRefs: ["8B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CG3: the point dividing a line in a ratio",
  ...cg3
});
