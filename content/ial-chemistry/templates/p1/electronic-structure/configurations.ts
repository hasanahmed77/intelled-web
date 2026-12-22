// IE3: configurations of atoms and ions to Kr, Cr and Cu, unpaired electrons, orbitals. Shared logic: content/ial-chemistry/lib/electronic.ts.
import { defineTemplate } from "@/features/content/template";
import { ie3 } from "../../../lib/electronic";

export default defineTemplate({
  id: "ich1-electronic-configurations",
  subject: "ial-chemistry",
  paper: 1,
  topic: "electronic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IE3: configurations of atoms and ions to Kr, Cr and Cu, unpaired electrons, orbitals",
  ...ie3
});
