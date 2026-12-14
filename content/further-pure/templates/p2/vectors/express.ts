// VE1: a vector in terms of a and b, with midpoints and ratios (pattern catalogue: vectors.md). Shared logic: content/further-pure/lib/vectors.ts.
import { defineTemplate } from "@/features/content/template";
import { ve1 } from "../../../lib/vectors";

export default defineTemplate({
  id: "fp2-vectors-express",
  subject: "further-pure",
  paper: 2,
  topic: "vectors",
  specRefs: ["7A", "7D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VE1: a vector in terms of a and b, with midpoints and ratios",
  ...ve1
});
