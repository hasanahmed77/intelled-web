// VE4 and VE5: where two lines meet, ratios and areas (pattern catalogue: vectors.md). Shared logic: content/further-pure/lib/vectors.ts.
import { defineTemplate } from "@/features/content/template";
import { ve4 } from "../../../lib/vectors";

export default defineTemplate({
  id: "fp2-vectors-intersection",
  subject: "further-pure",
  paper: 2,
  topic: "vectors",
  specRefs: ["7A", "7D", "7F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VE4 and VE5: where two lines meet, ratios and areas",
  ...ve4
});
