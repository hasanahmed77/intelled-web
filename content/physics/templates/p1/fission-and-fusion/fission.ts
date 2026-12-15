// FF1: fission and chain reactions (pattern catalogue: fission-and-fusion.md). Shared logic: content/physics/lib/fission-and-fusion.ts.
import { defineTemplate } from "@/features/content/template";
import { ff1 } from "../../../lib/fission-and-fusion";

export default defineTemplate({
  id: "ph1-fission-and-fusion-fission",
  subject: "physics",
  paper: 1,
  topic: "fission-and-fusion",
  specRefs: ["7E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FF1: fission and chain reactions",
  ...ff1
});
