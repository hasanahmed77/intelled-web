// MA2: Ea from the gradient of ln k against 1/T, from two points or two rate constants, kinetic and thermodynamic stability. Shared logic: content/ial-chemistry/lib/mechanisms.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { ma2 } from "../../../lib/mechanisms";

export default defineTemplate({
  id: "ich4-mech-arrhenius",
  subject: "ial-chemistry",
  paper: 4,
  topic: "rate-mechanisms",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA2: Ea from the gradient of ln k against 1/T, from two points or two rate constants, kinetic and thermodynamic stability",
  ...minusSigns(ma2)
});
