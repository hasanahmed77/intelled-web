// IB1–IB2: forming ions, ionic formulae and ion configurations (pattern catalogue: ionic-bonding.md). Shared logic: content/chemistry/lib/ionic-bonding.ts.
import { defineTemplate } from "@/features/content/template";
import { ib1 } from "../../../lib/ionic-bonding";

export default defineTemplate({
  id: "ch1-ionic-bonding-ions-and-formulae",
  subject: "chemistry",
  paper: 1,
  topic: "ionic-bonding",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IB1–IB2: forming ions, ionic formulae and ion configurations",
  ...ib1
});
