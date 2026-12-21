// MT1, MT3: moment = force × perpendicular distance (pattern catalogue: moments.md). Shared logic: content/physics/lib/moments.ts.
import { defineTemplate } from "@/features/content/template";
import { mt1 } from "../../../lib/moments";

export default defineTemplate({
  id: "ph2-moments-moment-of-a-force",
  subject: "physics",
  paper: 2,
  topic: "moments",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT1, MT3: moment = force × perpendicular distance",
  ...mt1
});
