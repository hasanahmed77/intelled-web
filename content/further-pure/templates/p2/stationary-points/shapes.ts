// SP3: a shape with a fixed measure, maximised or minimised (pattern catalogue: stationary-points.md). Shared logic: content/further-pure/lib/stationary.ts.
import { defineTemplate } from "@/features/content/template";
import { sp3 } from "../../../lib/stationary";

export default defineTemplate({
  id: "fp2-stationary-points-shapes",
  subject: "further-pure",
  paper: 2,
  topic: "stationary-points",
  specRefs: ["9E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP3: a shape with a fixed measure, maximised or minimised",
  ...sp3
});
