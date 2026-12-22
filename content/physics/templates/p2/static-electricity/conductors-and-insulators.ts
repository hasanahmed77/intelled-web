// ES2: conductors and insulators (pattern catalogue: static-electricity.md). Shared logic: content/physics/lib/static-electricity.ts.
import { defineTemplate } from "@/features/content/template";
import { es2 } from "../../../lib/static-electricity";

export default defineTemplate({
  id: "ph2-static-electricity-conductors-and-insulators",
  subject: "physics",
  paper: 2,
  topic: "static-electricity",
  specRefs: ["2E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "ES2: conductors and insulators",
  ...es2
});
