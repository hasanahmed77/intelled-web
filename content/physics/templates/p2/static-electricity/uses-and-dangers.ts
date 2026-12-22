// ES6: uses and dangers (pattern catalogue: static-electricity.md). Shared logic: content/physics/lib/static-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { es6 } from "../../../lib/static-electricity";

export default defineTemplate({
  id: "ph2-static-electricity-uses-and-dangers",
  subject: "physics",
  paper: 2,
  topic: "static-electricity",
  specRefs: ["2E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "ES6: uses and dangers",
  ...es6
});
