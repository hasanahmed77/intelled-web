// RV1: reversible reactions (pattern catalogue: reversible-reactions.md). Shared logic: content/chemistry/lib/reversible-reactions.ts.
import { defineTemplate } from "@/features/content/template";
import { rv1 } from "../../../lib/reversible-reactions";

export default defineTemplate({
  id: "ch1-reversible-reactions-reversible-reactions",
  subject: "chemistry",
  paper: 1,
  topic: "reversible-reactions",
  specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RV1: reversible reactions",
  ...rv1
});
