// MG1: magnetic materials and induced magnetism (pattern catalogue: magnetism.md). Shared logic: content/physics/lib/magnetism.ts.
import { defineTemplate } from "@/features/content/template";
import { mg1 } from "../../../lib/magnetism";

export default defineTemplate({
  id: "ph2-magnetism-magnetic-materials",
  subject: "physics",
  paper: 2,
  topic: "magnetism",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MG1: magnetic materials and induced magnetism",
  ...mg1
});
