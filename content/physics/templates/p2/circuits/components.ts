// CI1, CI4: components, meters and investigation design (no diagram drawn) (pattern catalogue: circuits.md). Shared logic: content/physics/lib/circuits.ts.
import { defineTemplate } from "@/features/content/template";
import { ci1 } from "../../../lib/circuits";

export default defineTemplate({
  id: "ph2-circuits-components",
  subject: "physics",
  paper: 2,
  topic: "circuits",
  specRefs: ["2C"],
  difficulties: ["easy", "hard"],
  status: "approved",
  modelledOn: "CI1, CI4: components, meters and investigation design (no diagram drawn)",
  ...ci1
});
