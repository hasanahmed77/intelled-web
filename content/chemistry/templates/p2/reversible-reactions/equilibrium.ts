// RV2: equilibrium (C) (pattern catalogue: reversible-reactions.md). Shared logic: content/chemistry/lib/reversible-reactions.ts.
import { defineTemplate } from "@/features/content/template";
import { rv2 } from "../../../lib/reversible-reactions";

export default defineTemplate({
  id: "ch2-reversible-reactions-equilibrium",
  subject: "chemistry",
  paper: 2,
  topic: "reversible-reactions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RV2: equilibrium (C)",
  ...rv2
});
