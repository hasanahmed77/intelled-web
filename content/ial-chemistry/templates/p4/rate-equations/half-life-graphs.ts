// RE2: half-life from data, rate-concentration graph shapes, k from half-life, zero order from titration data. Shared logic: content/ial-chemistry/lib/rates.ts.
import { defineTemplate } from "@/features/content/template";
import { re2 } from "../../../lib/rates";

export default defineTemplate({
  id: "ich4-rates-half-life-graphs",
  subject: "ial-chemistry",
  paper: 4,
  topic: "rate-equations",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RE2: half-life from data, rate-concentration graph shapes, k from half-life, zero order from titration data",
  ...re2
});
