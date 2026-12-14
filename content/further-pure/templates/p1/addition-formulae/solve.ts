// AF3: solving an equation using an addition or multiple-angle identity (pattern catalogue: addition-formulae.md). Shared logic: content/further-pure/lib/addition.ts.
import { defineTemplate } from "@/features/content/template";
import { af3 } from "../../../lib/addition";

export default defineTemplate({
  id: "fp1-addition-formulae-solve",
  subject: "further-pure",
  paper: 1,
  topic: "addition-formulae",
  specRefs: ["10G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF3: solving an equation using an addition or multiple-angle identity",
  ...af3
});
