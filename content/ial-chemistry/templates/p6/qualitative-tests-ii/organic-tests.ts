// TA2: observations with Brady's, Tollens', dichromate, iodoform, hydrogencarbonate and bromine water; every positive test; a test to tell two compounds apart. Shared logic: content/ial-chemistry/lib/qual2.ts.
import { defineTemplate } from "@/features/content/template";
import { ta2 } from "../../../lib/qual2";

export default defineTemplate({
  id: "ich6-qual-organic-tests",
  subject: "ial-chemistry",
  paper: 6,
  topic: "qualitative-tests-ii",
  specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TA2: observations with Brady's, Tollens', dichromate, iodoform, hydrogencarbonate and bromine water; every positive test; a test to tell two compounds apart",
  ...ta2
});
