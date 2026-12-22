// CB3: diamond, graphite and C60 (pattern catalogue: covalent-bonding.md). Shared logic: content/chemistry/lib/covalent-bonding.ts.
import { defineTemplate } from "@/features/content/template";
import { cb3 } from "../../../lib/covalent-bonding";

export default defineTemplate({
  id: "ch1-covalent-bonding-giant-covalent",
  subject: "chemistry",
  paper: 1,
  topic: "covalent-bonding",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CB3: diamond, graphite and C60",
  ...cb3
});
