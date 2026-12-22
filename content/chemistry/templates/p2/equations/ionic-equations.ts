// CE3: ionic equations (pattern catalogue: equations.md). Shared logic: content/chemistry/lib/equations.ts.
import { defineTemplate } from "@/features/content/template";
import { ce3 } from "../../../lib/equations";

export default defineTemplate({
  id: "ch2-equations-ionic-equations",
  subject: "chemistry",
  paper: 2,
  topic: "equations",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CE3: ionic equations",
  ...ce3
});
