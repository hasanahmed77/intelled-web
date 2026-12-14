// AF4: integrating with a double- or triple-angle identity (pattern catalogue: addition-formulae.md). Shared logic: content/further-pure/lib/addition.ts.
import { defineTemplate } from "@/features/content/template";
import { af4 } from "../../../lib/addition";

export default defineTemplate({
  id: "fp2-addition-formulae-integrate",
  subject: "further-pure",
  paper: 2,
  topic: "addition-formulae",
  specRefs: ["10G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF4: integrating with a double- or triple-angle identity",
  ...af4
});
