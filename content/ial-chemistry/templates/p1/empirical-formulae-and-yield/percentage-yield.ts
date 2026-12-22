// EF2: percentage yield, the reactant in excess, and the reactant mass for a target yield. Shared logic: content/ial-chemistry/lib/empirical.ts.
import { defineTemplate } from "@/features/content/template";
import { ef2 } from "../../../lib/empirical";

export default defineTemplate({
  id: "ich1-empirical-percentage-yield",
  subject: "ial-chemistry",
  paper: 1,
  topic: "empirical-formulae-and-yield",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF2: percentage yield, the reactant in excess, and the reactant mass for a target yield",
  ...ef2
});
