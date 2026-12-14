// RD1: arc length, sector area and perimeter (pattern catalogue: radians.md). Shared logic: content/further-pure/lib/radians.ts.
import { defineTemplate } from "@/features/content/template";
import { rd1 } from "../../../lib/radians";

export default defineTemplate({
  id: "fp1-radians-sectors",
  subject: "further-pure",
  paper: 1,
  topic: "radians",
  specRefs: ["10A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RD1: arc length, sector area and perimeter",
  ...rd1
});
