// CE1–CE2: word equations, balancing and state symbols (pattern catalogue: equations.md). Shared logic: content/chemistry/lib/equations.ts.
import { defineTemplate } from "@/features/content/template";
import { ce2 } from "../../../lib/equations";

export default defineTemplate({
  id: "ch2-equations-balanced-equations",
  subject: "chemistry",
  paper: 2,
  topic: "equations",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CE1–CE2: word equations, balancing and state symbols",
  ...ce2
});
