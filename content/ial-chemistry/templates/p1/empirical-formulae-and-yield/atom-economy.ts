// EF3: atom economy, with coefficients, and comparing routes. Shared logic: content/ial-chemistry/lib/empirical.ts.
import { defineTemplate } from "@/features/content/template";
import { ef3 } from "../../../lib/empirical";

export default defineTemplate({
  id: "ich1-empirical-atom-economy",
  subject: "ial-chemistry",
  paper: 1,
  topic: "empirical-formulae-and-yield",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF3: atom economy, with coefficients, and comparing routes",
  ...ef3
});
