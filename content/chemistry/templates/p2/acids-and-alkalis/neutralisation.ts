// AA2: acids, alkalis and neutralisation (pattern catalogue: acids-and-alkalis.md). Shared logic: content/chemistry/lib/acids-and-alkalis.ts.
import { defineTemplate } from "@/features/content/template";
import { aa2 } from "../../../lib/acids-and-alkalis";

export default defineTemplate({
  id: "ch2-acids-and-alkalis-neutralisation",
  subject: "chemistry",
  paper: 2,
  topic: "acids-and-alkalis",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AA2: acids, alkalis and neutralisation",
  ...aa2
});
