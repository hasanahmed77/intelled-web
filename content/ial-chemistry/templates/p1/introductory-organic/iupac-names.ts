// IO2: IUPAC names of straight, branched and bent-chain alkanes, alkenes, alcohols and halogenoalkanes. Shared logic: content/ial-chemistry/lib/organic-intro.ts.
import { defineTemplate } from "@/features/content/template";
import { io2 } from "../../../lib/organic-intro";

export default defineTemplate({
  id: "ich1-organic-iupac-names",
  subject: "ial-chemistry",
  paper: 1,
  topic: "introductory-organic",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IO2: IUPAC names of straight, branched and bent-chain alkanes, alkenes, alcohols and halogenoalkanes",
  ...io2
});
