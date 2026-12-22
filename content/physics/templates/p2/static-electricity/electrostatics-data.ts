// ES4: investigations and data (no chart to read) (pattern catalogue: static-electricity.md). Shared logic: content/physics/lib/static-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { es4 } from "../../../lib/static-electricity";

export default defineTemplate({
  id: "ph2-static-electricity-electrostatics-data",
  subject: "physics",
  paper: 2,
  topic: "static-electricity",
  specRefs: ["2E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "ES4: investigations and data (no chart to read)",
  ...es4
});
