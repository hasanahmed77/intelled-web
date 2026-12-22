// EF2: formula of a metal oxide from a crucible experiment (pattern catalogue: empirical-formulae.md). Shared logic: content/chemistry/lib/empirical-formulae.ts.
import { defineTemplate } from "@/features/content/template";
import { ef2 } from "../../../lib/empirical-formulae";

export default defineTemplate({
  id: "ch1-empirical-formulae-metal-oxide",
  subject: "chemistry",
  paper: 1,
  topic: "empirical-formulae",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF2: formula of a metal oxide from a crucible experiment",
  ...ef2
});
