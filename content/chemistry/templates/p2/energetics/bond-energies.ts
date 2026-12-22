// EN3: bond energies and energy level diagrams (pattern catalogue: energetics.md). Shared logic: content/chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { en3 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ch2-energetics-bond-energies",
  subject: "chemistry",
  paper: 2,
  topic: "energetics",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EN3: bond energies and energy level diagrams",
  ...en3
});
