// ME1: fuses, circuit breakers, earthing and insulation (pattern catalogue: mains-electricity.md). Shared logic: content/physics/lib/mains-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { me1 } from "../../../lib/mains-electricity";

export default defineTemplate({
  id: "ph1-mains-electricity-electrical-safety",
  subject: "physics",
  paper: 1,
  topic: "mains-electricity",
  specRefs: ["2A", "2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ME1: fuses, circuit breakers, earthing and insulation",
  ...me1
});
