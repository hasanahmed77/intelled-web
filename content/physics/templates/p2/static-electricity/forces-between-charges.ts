// ES3: forces between charges (pattern catalogue: static-electricity.md). Shared logic: content/physics/lib/static-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { es3 } from "../../../lib/static-electricity";

export default defineTemplate({
  id: "ph2-static-electricity-forces-between-charges",
  subject: "physics",
  paper: 2,
  topic: "static-electricity",
  specRefs: ["2E"],
  difficulties: ["easy", "hard"],
  status: "approved",
  modelledOn: "ES3: forces between charges",
  ...es3
});
