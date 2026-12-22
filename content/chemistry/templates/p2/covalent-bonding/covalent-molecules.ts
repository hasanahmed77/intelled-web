// CB1: covalent bonds, shared and non-bonding pairs (pattern catalogue: covalent-bonding.md). Shared logic: content/chemistry/lib/covalent-bonding.ts.
import { defineTemplate } from "@/features/content/template";
import { cb1 } from "../../../lib/covalent-bonding";

export default defineTemplate({
  id: "ch2-covalent-bonding-covalent-molecules",
  subject: "chemistry",
  paper: 2,
  topic: "covalent-bonding",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CB1: covalent bonds, shared and non-bonding pairs",
  ...cb1
});
