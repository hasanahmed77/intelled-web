// SP5: forces and energy in a stretched system (pattern catalogue: springs.md). Shared logic: content/physics/lib/springs.ts.
import { defineTemplate } from "@/features/content/template";
import { sp5 } from "../../../lib/springs";

export default defineTemplate({
  id: "ph2-springs-forces-and-energy",
  subject: "physics",
  paper: 2,
  topic: "springs",
  specRefs: ["1G"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "SP5: forces and energy in a stretched system",
  ...sp5
});
