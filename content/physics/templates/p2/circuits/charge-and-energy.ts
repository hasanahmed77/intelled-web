// CI3: charge, current, energy and voltage (pattern catalogue: circuits.md). Shared logic: content/physics/lib/circuits.ts.
import { defineTemplate } from "@/features/content/template";
import { ci3 } from "../../../lib/circuits";

export default defineTemplate({
  id: "ph2-circuits-charge-and-energy",
  subject: "physics",
  paper: 2,
  topic: "circuits",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI3: charge, current, energy and voltage",
  ...ci3
});
