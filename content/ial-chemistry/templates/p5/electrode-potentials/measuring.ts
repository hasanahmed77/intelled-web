// EP1: features of the standard hydrogen electrode, items for a half-cell measurement, mass of salt for a 1.00 mol dm-3 solution, cell diagrams. Shared logic: content/ial-chemistry/lib/electrodes.ts.
import { defineTemplate } from "@/features/content/template";
import { ep1 } from "../../../lib/electrodes";

export default defineTemplate({
  id: "ich5-electrodes-measuring",
  subject: "ial-chemistry",
  paper: 5,
  topic: "electrode-potentials",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP1: features of the standard hydrogen electrode, items for a half-cell measurement, mass of salt for a 1.00 mol dm-3 solution, cell diagrams",
  ...ep1
});
