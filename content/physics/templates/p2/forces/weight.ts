// FO4: weight, mass and g (pattern catalogue: forces.md). Shared logic: content/physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fo4 } from "../../../lib/forces";

export default defineTemplate({
  id: "ph2-forces-weight",
  subject: "physics",
  paper: 2,
  topic: "forces",
  specRefs: ["1E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "FO4: weight, mass and g",
  ...fo4
});
