// TN4: points with a given gradient, parallel tangents, constants from a normal (pattern catalogue: tangents-and-normals.md). Shared logic: content/further-pure/lib/tangents.ts.
import { defineTemplate } from "@/features/content/template";
import { tn4 } from "../../../lib/tangents";

export default defineTemplate({
  id: "fp1-tangents-and-normals-conditions",
  subject: "further-pure",
  paper: 1,
  topic: "tangents-and-normals",
  specRefs: ["9F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TN4: points with a given gradient, parallel tangents, constants from a normal",
  ...tn4
});
