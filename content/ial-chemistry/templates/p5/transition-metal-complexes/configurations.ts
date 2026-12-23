// TM1: configurations of transition metal ions, oxidation number and d electrons in a complex, why Zn and Sc are not transition metals, several oxidation states. Shared logic: content/ial-chemistry/lib/tm.ts.
import { defineTemplate } from "@/features/content/template";
import { tm1 } from "../../../lib/tm";

export default defineTemplate({
  id: "ich5-tm-configurations",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-complexes",
  specRefs: ["5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TM1: configurations of transition metal ions, oxidation number and d electrons in a complex, why Zn and Sc are not transition metals, several oxidation states",
  ...tm1
});
