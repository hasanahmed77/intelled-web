// ES5: charge, current and energy in discharges (pattern catalogue: static-electricity.md). Shared logic: content/physics/lib/static-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { es5 } from "../../../lib/static-electricity";

export default defineTemplate({
  id: "ph2-static-electricity-discharges",
  subject: "physics",
  paper: 2,
  topic: "static-electricity",
  specRefs: ["2E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "ES5: charge, current and energy in discharges",
  ...es5
});
