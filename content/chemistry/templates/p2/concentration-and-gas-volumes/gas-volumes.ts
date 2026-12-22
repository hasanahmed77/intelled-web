// CG2: molar gas volume at rtp (pattern catalogue: concentration-and-gas-volumes.md). Shared logic: content/chemistry/lib/concentration-and-gas-volumes.ts.
import { defineTemplate } from "@/features/content/template";
import { cg2 } from "../../../lib/concentration-and-gas-volumes";

export default defineTemplate({
  id: "ch2-concentration-and-gas-volumes-gas-volumes",
  subject: "chemistry",
  paper: 2,
  topic: "concentration-and-gas-volumes",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CG2: molar gas volume at rtp",
  ...cg2
});
