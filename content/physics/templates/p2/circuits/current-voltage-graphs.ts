// CI5: current–voltage graphs (described, not drawn) (pattern catalogue: circuits.md). Shared logic: content/physics/lib/circuits.ts.
import { defineTemplate } from "@/features/content/template";
import { ci5 } from "../../../lib/circuits";

export default defineTemplate({
  id: "ph2-circuits-current-voltage-graphs",
  subject: "physics",
  paper: 2,
  topic: "circuits",
  specRefs: ["2C", "2D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "CI5: current–voltage graphs (described, not drawn)",
  ...ci5
});
