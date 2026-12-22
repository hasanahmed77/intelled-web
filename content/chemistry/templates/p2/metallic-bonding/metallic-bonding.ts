// MB1: metallic bonding, conduction and malleability (C) (pattern catalogue: metallic-bonding.md). Shared logic: content/chemistry/lib/metallic-bonding.ts.
import { defineTemplate } from "@/features/content/template";
import { mb1 } from "../../../lib/metallic-bonding";

export default defineTemplate({
  id: "ch2-metallic-bonding-metallic-bonding",
  subject: "chemistry",
  paper: 2,
  topic: "metallic-bonding",
  specRefs: ["1M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MB1: metallic bonding, conduction and malleability (C)",
  ...mb1
});
