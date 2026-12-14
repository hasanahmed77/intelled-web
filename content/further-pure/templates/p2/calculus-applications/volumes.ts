// CA3: volumes of revolution about the x-axis (pattern catalogue: calculus-applications.md). Shared logic: content/further-pure/lib/applications.ts.
import { defineTemplate } from "@/features/content/template";
import { ca3 } from "../../../lib/applications";

export default defineTemplate({
  id: "fp2-calculus-applications-volumes",
  subject: "further-pure",
  paper: 2,
  topic: "calculus-applications",
  specRefs: ["9C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA3: volumes of revolution about the x-axis",
  ...ca3
});
