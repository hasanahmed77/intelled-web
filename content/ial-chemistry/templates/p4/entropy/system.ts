// EN1: sign of entropy change for state changes, standard entropy change of the system with and without coefficients, why the sign is expected. Shared logic: content/ial-chemistry/lib/entropy.ts.
import { defineTemplate } from "@/features/content/template";
import { en1 } from "../../../lib/entropy";

export default defineTemplate({
  id: "ich4-entropy-system",
  subject: "ial-chemistry",
  paper: 4,
  topic: "entropy",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EN1: sign of entropy change for state changes, standard entropy change of the system with and without coefficients, why the sign is expected",
  ...en1
});
