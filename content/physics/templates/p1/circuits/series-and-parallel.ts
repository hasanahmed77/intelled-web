// CI2: V = IR, series and parallel rules (pattern catalogue: circuits.md). Shared logic: content/physics/lib/circuits.ts.
import { defineTemplate } from "@/features/content/template";
import { ci2 } from "../../../lib/circuits";

export default defineTemplate({
  id: "ph1-circuits-series-and-parallel",
  subject: "physics",
  paper: 1,
  topic: "circuits",
  specRefs: ["2C", "2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI2: V = IR, series and parallel rules",
  ...ci2
});
