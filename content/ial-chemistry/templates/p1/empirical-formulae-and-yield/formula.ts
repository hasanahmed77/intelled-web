// EF1: empirical formula from percentages by mass, then the molecular formula. Shared logic: content/ial-chemistry/lib/empirical.ts.
import { defineTemplate } from "@/features/content/template";
import { ef1 } from "../../../lib/empirical";

export default defineTemplate({
  id: "ich1-empirical-formula",
  subject: "ial-chemistry",
  paper: 1,
  topic: "empirical-formulae-and-yield",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF1: empirical formula from percentages by mass, then the molecular formula",
  ...ef1
});
