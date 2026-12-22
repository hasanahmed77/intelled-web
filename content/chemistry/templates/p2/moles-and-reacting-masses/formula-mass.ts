// MR1–MR2: relative formula mass and moles (pattern catalogue: moles-and-reacting-masses.md). Shared logic: content/chemistry/lib/moles-and-reacting-masses.ts.
import { defineTemplate } from "@/features/content/template";
import { mr1 } from "../../../lib/moles-and-reacting-masses";

export default defineTemplate({
  id: "ch2-moles-and-reacting-masses-formula-mass",
  subject: "chemistry",
  paper: 2,
  topic: "moles-and-reacting-masses",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MR1–MR2: relative formula mass and moles",
  ...mr1
});
