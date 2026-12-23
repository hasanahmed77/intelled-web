// CC1: Tollens' and Fehling's observations, which tests are positive for a carbonyl compound, telling ketones apart with iodoform and Brady's derivatives. Shared logic: content/ial-chemistry/lib/carbonyls.ts.
import { defineTemplate } from "@/features/content/template";
import { cc1 } from "../../../lib/carbonyls";

export default defineTemplate({
  id: "ich4-carbonyls-tests",
  subject: "ial-chemistry",
  paper: 4,
  topic: "carbonyls-and-carboxylic-acids",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CC1: Tollens' and Fehling's observations, which tests are positive for a carbonyl compound, telling ketones apart with iodoform and Brady's derivatives",
  ...cc1
});
