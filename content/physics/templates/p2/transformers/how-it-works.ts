// TR2: how a transformer works (pattern catalogue: transformers.md). Shared logic: content/physics/lib/transformers.ts.
import { defineTemplate } from "@/features/content/template";
import { tr2 } from "../../../lib/transformers";

export default defineTemplate({
  id: "ph2-transformers-how-it-works",
  subject: "physics",
  paper: 2,
  topic: "transformers",
  specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR2: how a transformer works",
  ...tr2
});
