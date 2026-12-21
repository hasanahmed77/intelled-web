// GO2: orbits and forces (directions as choices, no drawing) (pattern catalogue: gravity-and-orbits.md). Shared logic: content/physics/lib/gravity-and-orbits.ts.
import { defineTemplate } from "@/features/content/template";
import { go2 } from "../../../lib/gravity-and-orbits";

export default defineTemplate({
  id: "ph1-gravity-and-orbits-orbits-and-forces",
  subject: "physics",
  paper: 1,
  topic: "gravity-and-orbits",
  specRefs: ["8B"],
  difficulties: ["medium"],
  status: "approved",
  modelledOn: "GO2: orbits and forces (directions as choices, no drawing)",
  ...go2
});
