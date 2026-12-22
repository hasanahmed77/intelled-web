// MG3: field of a current (pattern catalogue: magnetism.md). Shared logic: content/physics/lib/magnetism.ts.
import { defineTemplate } from "@/features/content/template";
import { mg3 } from "../../../lib/magnetism";

export default defineTemplate({
  id: "ph2-magnetism-field-of-a-current",
  subject: "physics",
  paper: 2,
  topic: "magnetism",
  specRefs: ["6C"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "MG3: field of a current",
  ...mg3
});
