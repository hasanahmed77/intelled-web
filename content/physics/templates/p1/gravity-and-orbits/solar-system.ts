// GO1: the Solar System and gravity (pattern catalogue: gravity-and-orbits.md). Shared logic: content/physics/lib/gravity-and-orbits.ts.
import { defineTemplate } from "@/features/content/template";
import { go1 } from "../../../lib/gravity-and-orbits";

export default defineTemplate({
  id: "ph1-gravity-and-orbits-solar-system",
  subject: "physics",
  paper: 1,
  topic: "gravity-and-orbits",
  specRefs: ["8B"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "GO1: the Solar System and gravity",
  ...go1
});
