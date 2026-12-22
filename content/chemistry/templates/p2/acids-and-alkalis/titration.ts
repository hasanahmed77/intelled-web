// AA3: titration (C) (pattern catalogue: acids-and-alkalis.md). Shared logic: content/chemistry/lib/acids-and-alkalis.ts.
import { defineTemplate } from "@/features/content/template";
import { aa3 } from "../../../lib/acids-and-alkalis";

export default defineTemplate({
  id: "ch2-acids-and-alkalis-titration",
  subject: "chemistry",
  paper: 2,
  topic: "acids-and-alkalis",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AA3: titration (C)",
  ...aa3
});
