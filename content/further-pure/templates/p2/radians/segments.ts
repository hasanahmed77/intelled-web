// RD3: segments and overlapping circles (pattern catalogue: radians.md). Shared logic: content/further-pure/lib/radians.ts.
import { defineTemplate } from "@/features/content/template";
import { rd3 } from "../../../lib/radians";

export default defineTemplate({
  id: "fp2-radians-segments",
  subject: "further-pure",
  paper: 2,
  topic: "radians",
  specRefs: ["10A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RD3: segments and overlapping circles",
  ...rd3
});
