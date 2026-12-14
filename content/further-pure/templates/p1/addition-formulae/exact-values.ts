// AF2: exact values with the addition formulae (pattern catalogue: addition-formulae.md). Shared logic: content/further-pure/lib/addition.ts.
import { defineTemplate } from "@/features/content/template";
import { af2 } from "../../../lib/addition";

export default defineTemplate({
  id: "fp1-addition-formulae-exact-values",
  subject: "further-pure",
  paper: 1,
  topic: "addition-formulae",
  specRefs: ["10G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF2: exact values with the addition formulae",
  ...af2
});
