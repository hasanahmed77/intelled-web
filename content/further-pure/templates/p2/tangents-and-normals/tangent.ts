// TN1: the gradient and the tangent at a point (pattern catalogue: tangents-and-normals.md). Shared logic: content/further-pure/lib/tangents.ts.
import { defineTemplate } from "@/features/content/template";
import { tn1 } from "../../../lib/tangents";

export default defineTemplate({
  id: "fp2-tangents-and-normals-tangent",
  subject: "further-pure",
  paper: 2,
  topic: "tangents-and-normals",
  specRefs: ["9F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TN1: the gradient and the tangent at a point",
  ...tn1
});
