// FO6: explaining motion with forces (pattern catalogue: forces.md). Shared logic: content/physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fo6 } from "../../../lib/forces";

export default defineTemplate({
  id: "ph1-forces-terminal-velocity",
  subject: "physics",
  paper: 1,
  topic: "forces",
  specRefs: ["1D", "1F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "FO6: explaining motion with forces",
  ...fo6
});
