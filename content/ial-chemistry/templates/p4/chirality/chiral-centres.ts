// CH1: whether a molecule has a chiral centre, counting chiral centres, number of optical isomers, enantiomers. Shared logic: content/ial-chemistry/lib/chirality.ts.
import { defineTemplate } from "@/features/content/template";
import { ch1 } from "../../../lib/chirality";

export default defineTemplate({
  id: "ich4-chirality-chiral-centres",
  subject: "ial-chemistry",
  paper: 4,
  topic: "chirality",
  specRefs: ["4H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CH1: whether a molecule has a chiral centre, counting chiral centres, number of optical isomers, enantiomers",
  ...ch1
});
