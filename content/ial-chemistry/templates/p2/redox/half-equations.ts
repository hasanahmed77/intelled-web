// RC3: electrons in a half-equation, writing half-equations, combining two into an overall ionic equation. Shared logic: content/ial-chemistry/lib/redox.ts.
import { defineTemplate } from "@/features/content/template";
import { rc3 } from "../../../lib/redox";

export default defineTemplate({
  id: "ich2-redox-half-equations",
  subject: "ial-chemistry",
  paper: 2,
  topic: "redox",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC3: electrons in a half-equation, writing half-equations, combining two into an overall ionic equation",
  ...rc3
});
