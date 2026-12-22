// AA1: indicators and pH (pattern catalogue: acids-and-alkalis.md). Shared logic: content/chemistry/lib/acids-and-alkalis.ts.
import { defineTemplate } from "@/features/content/template";
import { aa1 } from "../../../lib/acids-and-alkalis";

export default defineTemplate({
  id: "ch1-acids-and-alkalis-indicators-and-ph",
  subject: "chemistry",
  paper: 1,
  topic: "acids-and-alkalis",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AA1: indicators and pH",
  ...aa1
});
