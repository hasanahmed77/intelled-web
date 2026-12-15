// FF5: conditions for fusion (pattern catalogue: fission-and-fusion.md). Shared logic: content/physics/lib/fission-and-fusion.ts.
import { defineTemplate } from "@/features/content/template";
import { ff5 } from "../../../lib/fission-and-fusion";

export default defineTemplate({
  id: "ph1-fission-and-fusion-fusion-conditions",
  subject: "physics",
  paper: 1,
  topic: "fission-and-fusion",
  specRefs: ["7F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "FF5: conditions for fusion",
  ...ff5
});
