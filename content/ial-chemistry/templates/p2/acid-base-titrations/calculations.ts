// AB1: concentration from a titre, mass of solute with dilution and a 1:2 ratio, back titration to % purity. Shared logic: content/ial-chemistry/lib/titrations.ts.
import { defineTemplate } from "@/features/content/template";
import { ab1 } from "../../../lib/titrations";

export default defineTemplate({
  id: "ich2-titration-calculations",
  subject: "ial-chemistry",
  paper: 2,
  topic: "acid-base-titrations",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB1: concentration from a titre, mass of solute with dilution and a 1:2 ratio, back titration to % purity",
  ...ab1
});
