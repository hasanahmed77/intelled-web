// GO3: orbital speed v = 2πr/T (pattern catalogue: gravity-and-orbits.md). Shared logic: content/physics/lib/gravity-and-orbits.ts.
import { defineTemplate } from "@/features/content/template";
import { go3 } from "../../../lib/gravity-and-orbits";

export default defineTemplate({
  id: "ph1-gravity-and-orbits-orbital-speed",
  subject: "physics",
  paper: 1,
  topic: "gravity-and-orbits",
  specRefs: ["8B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GO3: orbital speed v = 2πr/T",
  ...go3
});
