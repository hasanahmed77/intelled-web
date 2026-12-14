// SP2: the greatest or least value of an expression (pattern catalogue: stationary-points.md). Shared logic: content/further-pure/lib/stationary.ts.
import { defineTemplate } from "@/features/content/template";
import { sp2 } from "../../../lib/stationary";

export default defineTemplate({
  id: "fp1-stationary-points-optimise",
  subject: "further-pure",
  paper: 1,
  topic: "stationary-points",
  specRefs: ["9E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP2: the greatest or least value of an expression",
  ...sp2
});
