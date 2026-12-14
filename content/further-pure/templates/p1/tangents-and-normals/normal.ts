// TN2: the normal at a point (pattern catalogue: tangents-and-normals.md). Shared logic: content/further-pure/lib/tangents.ts.
import { defineTemplate } from "@/features/content/template";
import { tn2 } from "../../../lib/tangents";

export default defineTemplate({
  id: "fp1-tangents-and-normals-normal",
  subject: "further-pure",
  paper: 1,
  topic: "tangents-and-normals",
  specRefs: ["9F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TN2: the normal at a point",
  ...tn2
});
