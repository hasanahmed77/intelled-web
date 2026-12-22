// MB2: which structure from melting point and conductivity data (C) (pattern catalogue: metallic-bonding.md). Shared logic: content/chemistry/lib/metallic-bonding.ts.
import { defineTemplate } from "@/features/content/template";
import { mb2 } from "../../../lib/metallic-bonding";

export default defineTemplate({
  id: "ch2-metallic-bonding-structure-from-data",
  subject: "chemistry",
  paper: 2,
  topic: "metallic-bonding",
  specRefs: ["1M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MB2: which structure from melting point and conductivity data (C)",
  ...mb2
});
