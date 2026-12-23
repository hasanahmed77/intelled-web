// TK2: autocatalysis by Mn2+, the iron-catalysed peroxodisulfate-iodide reaction, feasibility of each step from E values. Shared logic: content/ial-chemistry/lib/tmcat.ts.
import { defineTemplate } from "@/features/content/template";
import { tk2 } from "../../../lib/tmcat";

export default defineTemplate({
  id: "ich5-tmcat-homogeneous",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-catalysis",
  specRefs: ["5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TK2: autocatalysis by Mn2+, the iron-catalysed peroxodisulfate-iodide reaction, feasibility of each step from E values",
  ...tk2
});
