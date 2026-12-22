// EI2: industrial conditions: compromise temperature, pressure cost and safety, full discussion with recycling. Shared logic: content/ial-chemistry/lib/equilibria.ts.
import { defineTemplate } from "@/features/content/template";
import { ei2 } from "../../../lib/equilibria";

export default defineTemplate({
  id: "ich2-equilibria-industrial",
  subject: "ial-chemistry",
  paper: 2,
  topic: "equilibria-introduction",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EI2: industrial conditions: compromise temperature, pressure cost and safety, full discussion with recycling",
  ...ei2
});
