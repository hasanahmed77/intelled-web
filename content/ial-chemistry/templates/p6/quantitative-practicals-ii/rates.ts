// MD6: 1/t as rate, orders from graph shapes and half-lives, quenching, activation energy from an Arrhenius gradient. Shared logic: content/ial-chemistry/lib/quant2.ts.
import { defineTemplate } from "@/features/content/template";
import { md6 } from "../../../lib/quant2";

export default defineTemplate({
  id: "ich6-quant-rates",
  subject: "ial-chemistry",
  paper: 6,
  topic: "quantitative-practicals-ii",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD6: 1/t as rate, orders from graph shapes and half-lives, quenching, activation energy from an Arrhenius gradient",
  ...md6
});
