// EP2: E cell from two half-cells, feasibility of a reaction, the final oxidation state of vanadium with a reducing agent, kinetic stability. Shared logic: content/ial-chemistry/lib/electrodes.ts.
import { defineTemplate } from "@/features/content/template";
import { ep2 } from "../../../lib/electrodes";

export default defineTemplate({
  id: "ich5-electrodes-feasibility",
  subject: "ial-chemistry",
  paper: 5,
  topic: "electrode-potentials",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP2: E cell from two half-cells, feasibility of a reaction, the final oxidation state of vanadium with a reducing agent, kinetic stability",
  ...ep2
});
