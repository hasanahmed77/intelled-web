// CO3: evidence for the Big Bang (pattern catalogue: cosmology.md). Shared logic: content/physics/lib/cosmology.ts.
import { defineTemplate } from "@/features/content/template";
import { co3 } from "../../../lib/cosmology";

export default defineTemplate({
  id: "ph2-cosmology-big-bang-evidence",
  subject: "physics",
  paper: 2,
  topic: "cosmology",
  specRefs: ["8E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "CO3: evidence for the Big Bang",
  ...co3
});
