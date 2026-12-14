// RD2: conditions on a sector giving a range of radii (pattern catalogue: radians.md). Shared logic: content/further-pure/lib/radians.ts.
import { defineTemplate } from "@/features/content/template";
import { rd2 } from "../../../lib/radians";

export default defineTemplate({
  id: "fp1-radians-conditions",
  subject: "further-pure",
  paper: 1,
  topic: "radians",
  specRefs: ["10A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RD2: conditions on a sector giving a range of radii",
  ...rd2
});
