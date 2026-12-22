// IO3: counting structural isomers, which pair are isomers, why a formula can't give a name. Shared logic: content/ial-chemistry/lib/organic-intro.ts.
import { defineTemplate } from "@/features/content/template";
import { io3 } from "../../../lib/organic-intro";

export default defineTemplate({
  id: "ich1-organic-isomers",
  subject: "ial-chemistry",
  paper: 1,
  topic: "introductory-organic",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IO3: counting structural isomers, which pair are isomers, why a formula can't give a name",
  ...io3
});
