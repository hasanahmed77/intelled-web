// SP4: unknown coefficients of a cubic from its turning points (pattern catalogue: stationary-points.md). Shared logic: content/further-pure/lib/stationary.ts.
import { defineTemplate } from "@/features/content/template";
import { sp4 } from "../../../lib/stationary";

export default defineTemplate({
  id: "fp1-stationary-points-unknown-coefficients",
  subject: "further-pure",
  paper: 1,
  topic: "stationary-points",
  specRefs: ["9D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP4: unknown coefficients of a cubic from its turning points",
  ...sp4
});
