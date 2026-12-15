// FF4: fission vs fusion (pattern catalogue: fission-and-fusion.md). Shared logic: content/physics/lib/fission-and-fusion.ts.
import { defineTemplate } from "@/features/content/template";
import { ff4 } from "../../../lib/fission-and-fusion";

export default defineTemplate({
  id: "ph2-fission-and-fusion-fission-vs-fusion",
  subject: "physics",
  paper: 2,
  topic: "fission-and-fusion",
  specRefs: ["7E", "7F"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "FF4: fission vs fusion",
  ...ff4
});
