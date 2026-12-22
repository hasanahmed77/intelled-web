// CM3: electronegativity, polar bonds and polar or non-polar molecules. Shared logic: content/ial-chemistry/lib/covalent.ts.
import { defineTemplate } from "@/features/content/template";
import { cm3 } from "../../../lib/covalent";

export default defineTemplate({
  id: "ich1-covalent-polarity",
  subject: "ial-chemistry",
  paper: 1,
  topic: "covalent-and-metallic-bonding",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CM3: electronegativity, polar bonds and polar or non-polar molecules",
  ...cm3
});
