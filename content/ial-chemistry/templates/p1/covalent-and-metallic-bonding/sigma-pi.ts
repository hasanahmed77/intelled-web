// CM1: sigma and pi bonds, and the types of bond present in a compound (dative bonds). Shared logic: content/ial-chemistry/lib/covalent.ts.
import { defineTemplate } from "@/features/content/template";
import { cm1 } from "../../../lib/covalent";

export default defineTemplate({
  id: "ich1-covalent-sigma-pi",
  subject: "ial-chemistry",
  paper: 1,
  topic: "covalent-and-metallic-bonding",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CM1: sigma and pi bonds, and the types of bond present in a compound (dative bonds)",
  ...cm1
});
