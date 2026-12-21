// GO4: evaluating g × r² from data (pattern catalogue: gravity-and-orbits.md). Shared logic: content/physics/lib/gravity-and-orbits.ts.
import { defineTemplate } from "@/features/content/template";
import { go4 } from "../../../lib/gravity-and-orbits";

export default defineTemplate({
  id: "ph2-gravity-and-orbits-gravity-relationship",
  subject: "physics",
  paper: 2,
  topic: "gravity-and-orbits",
  specRefs: ["8B"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "GO4: evaluating g × r² from data",
  ...go4
});
