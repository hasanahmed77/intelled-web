// ME3: alternating and direct current (pattern catalogue: mains-electricity.md). Shared logic: content/physics/lib/mains-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { me3 } from "../../../lib/mains-electricity";

export default defineTemplate({
  id: "ph2-mains-electricity-ac-and-dc",
  subject: "physics",
  paper: 2,
  topic: "mains-electricity",
  specRefs: ["2B"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "ME3: alternating and direct current",
  ...me3
});
