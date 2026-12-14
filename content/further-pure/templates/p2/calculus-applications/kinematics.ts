// CA1: kinematics with calculus (rest, acceleration, displacement, distance, least speed) (pattern catalogue: calculus-applications.md). Shared logic: content/further-pure/lib/applications.ts.
import { defineTemplate } from "@/features/content/template";
import { ca1 } from "../../../lib/applications";

export default defineTemplate({
  id: "fp2-calculus-applications-kinematics",
  subject: "further-pure",
  paper: 2,
  topic: "calculus-applications",
  specRefs: ["9C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA1: kinematics with calculus (rest, acceleration, displacement, distance, least speed)",
  ...ca1
});
