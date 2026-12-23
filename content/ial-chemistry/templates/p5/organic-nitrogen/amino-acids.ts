// ON2: zwitterions, forms at low and high pH, melting temperatures, monomers of polyamides, hydrolysis in alkali. Shared logic: content/ial-chemistry/lib/orgn.ts.
import { defineTemplate } from "@/features/content/template";
import { on2 } from "../../../lib/orgn";

export default defineTemplate({
  id: "ich5-orgn-amino-acids",
  subject: "ial-chemistry",
  paper: 5,
  topic: "organic-nitrogen",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ON2: zwitterions, forms at low and high pH, melting temperatures, monomers of polyamides, hydrolysis in alkali",
  ...on2
});
