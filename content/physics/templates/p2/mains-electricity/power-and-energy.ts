// ME2: P = IV and E = IVt (pattern catalogue: mains-electricity.md). Shared logic: content/physics/lib/mains-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { me2 } from "../../../lib/mains-electricity";

export default defineTemplate({
  id: "ph2-mains-electricity-power-and-energy",
  subject: "physics",
  paper: 2,
  topic: "mains-electricity",
  specRefs: ["2A", "2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ME2: P = IV and E = IVt",
  ...me2
});
