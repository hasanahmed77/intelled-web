// ES1: charging by friction (pattern catalogue: static-electricity.md). Shared logic: content/physics/lib/static-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { es1 } from "../../../lib/static-electricity";

export default defineTemplate({
  id: "ph2-static-electricity-charging-by-friction",
  subject: "physics",
  paper: 2,
  topic: "static-electricity",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ES1: charging by friction",
  ...es1
});
