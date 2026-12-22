// IB2: isoelectronic ions, ionic radius order and explanation, melting temperatures. Shared logic: content/ial-chemistry/lib/ionic.ts.
import { defineTemplate } from "@/features/content/template";
import { ib2 } from "../../../lib/ionic";

export default defineTemplate({
  id: "ich1-ionic-ionic-radii",
  subject: "ial-chemistry",
  paper: 1,
  topic: "ionic-bonding",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IB2: isoelectronic ions, ionic radius order and explanation, melting temperatures",
  ...ib2
});
