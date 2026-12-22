// CB2: simple molecular substances (pattern catalogue: covalent-bonding.md). Shared logic: content/chemistry/lib/covalent-bonding.ts.
import { defineTemplate } from "@/features/content/template";
import { cb2 } from "../../../lib/covalent-bonding";

export default defineTemplate({
  id: "ch2-covalent-bonding-simple-molecular",
  subject: "chemistry",
  paper: 2,
  topic: "covalent-bonding",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CB2: simple molecular substances",
  ...cb2
});
