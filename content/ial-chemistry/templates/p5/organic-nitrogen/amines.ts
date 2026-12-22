// ON1: amine products with acids, acyl chlorides and halogenoalkanes, basicity, intermolecular forces in amines. Shared logic: content/ial-chemistry/lib/orgn.ts.
import { defineTemplate } from "@/features/content/template";
import { on1 } from "../../../lib/orgn";

export default defineTemplate({
  id: "ich5-orgn-amines",
  subject: "ial-chemistry",
  paper: 5,
  topic: "organic-nitrogen",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ON1: amine products with acids, acyl chlorides and halogenoalkanes, basicity, intermolecular forces in amines",
  ...on1
});
