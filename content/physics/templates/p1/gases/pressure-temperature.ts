// GA3: pressure and temperature (pattern catalogue: gases.md). Shared logic: content/physics/lib/gases.ts.
import { defineTemplate } from "@/features/content/template";
import { ga3 } from "../../../lib/gases";

export default defineTemplate({
  id: "ph1-gases-pressure-temperature",
  subject: "physics",
  paper: 1,
  topic: "gases",
  specRefs: ["5F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "GA3: pressure and temperature",
  ...ga3
});
