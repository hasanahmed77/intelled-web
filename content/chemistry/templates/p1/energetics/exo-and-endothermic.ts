// EN1: exothermic and endothermic changes (pattern catalogue: energetics.md). Shared logic: content/chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { en1 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ch1-energetics-exo-and-endothermic",
  subject: "chemistry",
  paper: 1,
  topic: "energetics",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EN1: exothermic and endothermic changes",
  ...en1
});
