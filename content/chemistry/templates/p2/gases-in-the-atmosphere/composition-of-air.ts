// GA1: composition of air and the percentage of oxygen (pattern catalogue: gases-in-the-atmosphere.md). Shared logic: content/chemistry/lib/gases-in-the-atmosphere.ts.
import { defineTemplate } from "@/features/content/template";
import { ga1 } from "../../../lib/gases-in-the-atmosphere";

export default defineTemplate({
  id: "ch2-gases-in-the-atmosphere-composition-of-air",
  subject: "chemistry",
  paper: 2,
  topic: "gases-in-the-atmosphere",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GA1: composition of air and the percentage of oxygen",
  ...ga1
});
