// TF1: flame colours, halide precipitates and ammonia, tests for sulfate, ammonium, carbonate and gases, why nitric acid is used. Shared logic: content/ial-chemistry/lib/qual1.ts.
import { defineTemplate } from "@/features/content/template";
import { tf1 } from "../../../lib/qual1";

export default defineTemplate({
  id: "ich3-qual-ion-tests",
  subject: "ial-chemistry",
  paper: 3,
  topic: "qualitative-tests-i",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TF1: flame colours, halide precipitates and ammonia, tests for sulfate, ammonium, carbonate and gases, why nitric acid is used",
  ...tf1
});
