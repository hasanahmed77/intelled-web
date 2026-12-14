// LP3: the vertices of R and the greatest and least values of P (pattern catalogue: linear-programming.md). Shared logic: content/further-pure/lib/linear-programming.ts.
import { defineTemplate } from "@/features/content/template";
import { lp3 } from "../../../lib/linear-programming";

export default defineTemplate({
  id: "fp2-linear-programming-objective",
  subject: "further-pure",
  paper: 2,
  topic: "linear-programming",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LP3: the vertices of R and the greatest and least values of P",
  ...lp3
});
