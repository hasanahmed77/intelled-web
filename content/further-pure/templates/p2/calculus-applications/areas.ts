// CA2: areas between a curve and the x-axis or a line (pattern catalogue: calculus-applications.md). Shared logic: content/further-pure/lib/applications.ts.
import { defineTemplate } from "@/features/content/template";
import { ca2 } from "../../../lib/applications";

export default defineTemplate({
  id: "fp2-calculus-applications-areas",
  subject: "further-pure",
  paper: 2,
  topic: "calculus-applications",
  specRefs: ["9C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA2: areas between a curve and the x-axis or a line",
  ...ca2
});
