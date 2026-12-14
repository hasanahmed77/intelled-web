// SP1: find and classify stationary points (pattern catalogue: stationary-points.md). Shared logic: content/further-pure/lib/stationary.ts.
import { defineTemplate } from "@/features/content/template";
import { sp1 } from "../../../lib/stationary";

export default defineTemplate({
  id: "fp2-stationary-points-classify",
  subject: "further-pure",
  paper: 2,
  topic: "stationary-points",
  specRefs: ["9D", "9E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP1: find and classify stationary points",
  ...sp1
});
