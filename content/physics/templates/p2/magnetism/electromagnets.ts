// MG4: electromagnets (no plotting) (pattern catalogue: magnetism.md). Shared logic: content/physics/lib/magnetism.ts.
import { defineTemplate } from "@/features/content/template";
import { mg4 } from "../../../lib/magnetism";

export default defineTemplate({
  id: "ph2-magnetism-electromagnets",
  subject: "physics",
  paper: 2,
  topic: "magnetism",
  specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MG4: electromagnets (no plotting)",
  ...mg4
});
