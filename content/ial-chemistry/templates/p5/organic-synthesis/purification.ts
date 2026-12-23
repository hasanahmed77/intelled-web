// OS3: extraction solvents, recrystallisation steps and reasons, melting temperatures and derivatives. Shared logic: content/ial-chemistry/lib/synthesis.ts.
import { defineTemplate } from "@/features/content/template";
import { os3 } from "../../../lib/synthesis";

export default defineTemplate({
  id: "ich5-synth-purification",
  subject: "ial-chemistry",
  paper: 5,
  topic: "organic-synthesis",
  specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OS3: extraction solvents, recrystallisation steps and reasons, melting temperatures and derivatives",
  ...os3
});
