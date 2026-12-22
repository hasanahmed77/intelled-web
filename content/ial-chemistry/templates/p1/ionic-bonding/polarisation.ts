// IB3: polarising power of cations and covalent character. Shared logic: content/ial-chemistry/lib/ionic.ts.
import { defineTemplate } from "@/features/content/template";
import { ib3 } from "../../../lib/ionic";

export default defineTemplate({
  id: "ich1-ionic-polarisation",
  subject: "ial-chemistry",
  paper: 1,
  topic: "ionic-bonding",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IB3: polarising power of cations and covalent character",
  ...ib3
});
