// TR1: turns ratio (pattern catalogue: transformers.md). Shared logic: content/physics/lib/transformers.ts.
import { defineTemplate } from "@/features/content/template";
import { tr1 } from "../../../lib/transformers";

export default defineTemplate({
  id: "ph2-transformers-turns-ratio",
  subject: "physics",
  paper: 2,
  topic: "transformers",
  specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR1: turns ratio",
  ...tr1
});
