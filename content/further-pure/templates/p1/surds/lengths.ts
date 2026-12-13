// S2: a length from an area, with surds (pattern catalogue: surds.md). Shared logic: content/further-pure/lib/surds.ts.
import { defineTemplate } from "@/features/content/template";
import { s2 } from "../../../lib/surds";

export default defineTemplate({
  id: "fp1-surds-lengths",
  subject: "further-pure",
  paper: 1,
  topic: "surds",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S2: a length from an area, with surds",
  ...s2
});
