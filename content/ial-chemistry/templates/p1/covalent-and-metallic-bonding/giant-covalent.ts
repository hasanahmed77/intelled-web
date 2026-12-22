// CM2: diamond, graphite, graphene and silicon dioxide: structure, bonding and properties. Shared logic: content/ial-chemistry/lib/covalent.ts.
import { defineTemplate } from "@/features/content/template";
import { cm2 } from "../../../lib/covalent";

export default defineTemplate({
  id: "ich1-covalent-giant-covalent",
  subject: "ial-chemistry",
  paper: 1,
  topic: "covalent-and-metallic-bonding",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CM2: diamond, graphite, graphene and silicon dioxide: structure, bonding and properties",
  ...cm2
});
