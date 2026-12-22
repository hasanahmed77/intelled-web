// WV5: reflection, refraction and wave data (nothing drawn) (pattern catalogue: waves.md). Shared logic: content/physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wv5 } from "../../../lib/waves";

export default defineTemplate({
  id: "ph2-waves-reflection-and-refraction",
  subject: "physics",
  paper: 2,
  topic: "waves",
  specRefs: ["3B", "3C"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "WV5: reflection, refraction and wave data (nothing drawn)",
  ...wv5
});
