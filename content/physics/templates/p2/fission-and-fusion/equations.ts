// FF3: fission and fusion equations (pattern catalogue: fission-and-fusion.md). Shared logic: content/physics/lib/fission-and-fusion.ts.
import { defineTemplate } from "@/features/content/template";
import { ff3 } from "../../../lib/fission-and-fusion";

export default defineTemplate({
  id: "ph2-fission-and-fusion-equations",
  subject: "physics",
  paper: 2,
  topic: "fission-and-fusion",
  specRefs: ["7E", "7F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "FF3: fission and fusion equations",
  ...ff3
});
