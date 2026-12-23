// EK1: Kc and Kp expressions for homogeneous, fractional-coefficient and heterogeneous equilibria (chosen until M-23). Shared logic: content/ial-chemistry/lib/kc.ts.
import { defineTemplate } from "@/features/content/template";
import { ek1 } from "../../../lib/kc";

export default defineTemplate({
  id: "ich4-kc-expressions",
  subject: "ial-chemistry",
  paper: 4,
  topic: "equilibrium-constants",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EK1: Kc and Kp expressions for homogeneous, fractional-coefficient and heterogeneous equilibria (chosen until M-23)",
  ...ek1
});
