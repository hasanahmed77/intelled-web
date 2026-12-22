// MG2: field patterns (described, not drawn) (pattern catalogue: magnetism.md). Shared logic: content/physics/lib/magnetism.ts.
import { defineTemplate } from "@/features/content/template";
import { mg2 } from "../../../lib/magnetism";

export default defineTemplate({
  id: "ph2-magnetism-field-patterns",
  subject: "physics",
  paper: 2,
  topic: "magnetism",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MG2: field patterns (described, not drawn)",
  ...mg2
});
