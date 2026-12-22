// FE4: reaction types, the odd one out of neutralisations, a formula from two electronic configurations. Shared logic: content/ial-chemistry/lib/equations.ts.
import { defineTemplate } from "@/features/content/template";
import { fe4 } from "../../../lib/equations";

export default defineTemplate({
  id: "ich1-equations-reaction-types",
  subject: "ial-chemistry",
  paper: 1,
  topic: "formulae-and-equations",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FE4: reaction types, the odd one out of neutralisations, a formula from two electronic configurations",
  ...fe4
});
