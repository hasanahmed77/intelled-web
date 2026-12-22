// CM4: metallic bonding, conductivity and melting temperatures of metals. Shared logic: content/ial-chemistry/lib/covalent.ts.
import { defineTemplate } from "@/features/content/template";
import { cm4 } from "../../../lib/covalent";

export default defineTemplate({
  id: "ich1-covalent-metallic",
  subject: "ial-chemistry",
  paper: 1,
  topic: "covalent-and-metallic-bonding",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CM4: metallic bonding, conductivity and melting temperatures of metals",
  ...cm4
});
