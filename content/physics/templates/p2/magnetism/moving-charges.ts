// MG5: force on a moving charge (pattern catalogue: magnetism.md). Shared logic: content/physics/lib/magnetism.ts.
import { defineTemplate } from "@/features/content/template";
import { mg5 } from "../../../lib/magnetism";

export default defineTemplate({
  id: "ph2-magnetism-moving-charges",
  subject: "physics",
  paper: 2,
  topic: "magnetism",
  specRefs: ["6C"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "MG5: force on a moving charge",
  ...mg5
});
