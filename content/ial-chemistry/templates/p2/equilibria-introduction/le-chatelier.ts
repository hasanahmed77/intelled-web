// EI1: catalysts and dynamic equilibrium, temperature shifts with reasons and colours, pressure and concentration changes. Shared logic: content/ial-chemistry/lib/equilibria.ts.
import { defineTemplate } from "@/features/content/template";
import { ei1 } from "../../../lib/equilibria";

export default defineTemplate({
  id: "ich2-equilibria-le-chatelier",
  subject: "ial-chemistry",
  paper: 2,
  topic: "equilibria-introduction",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EI1: catalysts and dynamic equilibrium, temperature shifts with reasons and colours, pressure and concentration changes",
  ...ei1
});
