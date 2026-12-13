// S1: rationalise and write in a given form (pattern catalogue: surds.md). Shared logic: content/further-pure/lib/surds.ts.
import { defineTemplate } from "@/features/content/template";
import { s1 } from "../../../lib/surds";

export default defineTemplate({
  id: "fp1-surds-rationalise",
  subject: "further-pure",
  paper: 1,
  topic: "surds",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S1: rationalise and write in a given form",
  ...s1
});
