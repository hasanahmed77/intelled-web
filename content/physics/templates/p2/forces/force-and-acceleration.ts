// FO3: F = ma (pattern catalogue: forces.md). Shared logic: content/physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fo3 } from "../../../lib/forces";

export default defineTemplate({
  id: "ph2-forces-force-and-acceleration",
  subject: "physics",
  paper: 2,
  topic: "forces",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FO3: F = ma",
  ...fo3
});
