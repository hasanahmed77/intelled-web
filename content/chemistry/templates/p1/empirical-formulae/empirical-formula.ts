// EF1: empirical formula from masses or percentages, then the molecular formula (pattern catalogue: empirical-formulae.md). Shared logic: content/chemistry/lib/empirical-formulae.ts.
import { defineTemplate } from "@/features/content/template";
import { ef1 } from "../../../lib/empirical-formulae";

export default defineTemplate({
  id: "ch1-empirical-formulae-empirical-formula",
  subject: "chemistry",
  paper: 1,
  topic: "empirical-formulae",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF1: empirical formula from masses or percentages, then the molecular formula",
  ...ef1
});
