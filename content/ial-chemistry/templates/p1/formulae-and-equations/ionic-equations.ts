// FE2: ionic equations with state symbols, spectator ions, the right ionic equation of four. Shared logic: content/ial-chemistry/lib/equations.ts.
import { defineTemplate } from "@/features/content/template";
import { fe2 } from "../../../lib/equations";

export default defineTemplate({
  id: "ich1-equations-ionic-equations",
  subject: "ial-chemistry",
  paper: 1,
  topic: "formulae-and-equations",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FE2: ionic equations with state symbols, spectator ions, the right ionic equation of four",
  ...fe2
});
