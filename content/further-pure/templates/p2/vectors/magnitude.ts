// VE2: magnitudes, unit vectors and an unknown from a magnitude (pattern catalogue: vectors.md). Shared logic: content/further-pure/lib/vectors.ts.
import { defineTemplate } from "@/features/content/template";
import { ve2 } from "../../../lib/vectors";

export default defineTemplate({
  id: "fp2-vectors-magnitude",
  subject: "further-pure",
  paper: 2,
  topic: "vectors",
  specRefs: ["7B", "7C", "7E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VE2: magnitudes, unit vectors and an unknown from a magnitude",
  ...ve2
});
