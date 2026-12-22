// CI6: explaining changes in a circuit (pattern catalogue: circuits.md). Shared logic: content/physics/lib/circuits.ts.
import { defineTemplate } from "@/features/content/template";
import { ci6 } from "../../../lib/circuits";

export default defineTemplate({
  id: "ph1-circuits-changes-in-a-circuit",
  subject: "physics",
  paper: 1,
  topic: "circuits",
  specRefs: ["2C", "2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI6: explaining changes in a circuit",
  ...ci6
});
