// TN3: where a tangent or normal meets the curve again (pattern catalogue: tangents-and-normals.md). Shared logic: content/further-pure/lib/tangents.ts.
import { defineTemplate } from "@/features/content/template";
import { tn3 } from "../../../lib/tangents";

export default defineTemplate({
  id: "fp1-tangents-and-normals-meets-again",
  subject: "further-pure",
  paper: 1,
  topic: "tangents-and-normals",
  specRefs: ["9F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TN3: where a tangent or normal meets the curve again",
  ...tn3
});
