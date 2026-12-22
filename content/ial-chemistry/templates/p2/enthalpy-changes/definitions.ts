// EC1: signs of standard enthalpy changes, standard conditions, reading an enthalpy profile, definition equations. Shared logic: content/ial-chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { ec1 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ich2-enthalpy-definitions",
  subject: "ial-chemistry",
  paper: 2,
  topic: "enthalpy-changes",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EC1: signs of standard enthalpy changes, standard conditions, reading an enthalpy profile, definition equations",
  ...ec1
});
