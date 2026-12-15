// GA4: pressure and volume (pattern catalogue: gases.md). Shared logic: content/physics/lib/gases.ts.
import { defineTemplate } from "@/features/content/template";
import { ga4 } from "../../../lib/gases";

export default defineTemplate({
  id: "ph2-gases-pressure-volume",
  subject: "physics",
  paper: 2,
  topic: "gases",
  specRefs: ["5F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GA4: pressure and volume",
  ...ga4
});
