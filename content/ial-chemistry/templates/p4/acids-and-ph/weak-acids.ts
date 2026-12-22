// AP3: Ka expression (chosen until M-23) and pKa, pH from Ka and c with the assumptions, pH from a mass in a volumetric flask, dilution of weak and strong acids. Shared logic: content/ial-chemistry/lib/acids.ts.
import { defineTemplate } from "@/features/content/template";
import { ap3 } from "../../../lib/acids";

export default defineTemplate({
  id: "ich4-acids-weak-acids",
  subject: "ial-chemistry",
  paper: 4,
  topic: "acids-and-ph",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP3: Ka expression (chosen until M-23) and pKa, pH from Ka and c with the assumptions, pH from a mass in a volumetric flask, dilution of weak and strong acids",
  ...ap3
});
