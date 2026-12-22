// EP4: where the fuel is oxidised, electron flow, advantages and disadvantages, electrode half-equations in acid and alkali. Shared logic: content/ial-chemistry/lib/electrodes.ts.
import { defineTemplate } from "@/features/content/template";
import { ep4 } from "../../../lib/electrodes";

export default defineTemplate({
  id: "ich5-electrodes-fuel-cells",
  subject: "ial-chemistry",
  paper: 5,
  topic: "electrode-potentials",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP4: where the fuel is oxidised, electron flow, advantages and disadvantages, electrode half-equations in acid and alkali",
  ...ep4
});
