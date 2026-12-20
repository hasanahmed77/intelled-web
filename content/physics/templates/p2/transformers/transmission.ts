// TR4: transmitting electricity (pattern catalogue: transformers.md). Shared logic: content/physics/lib/transformers.ts.
import { defineTemplate } from "@/features/content/template";
import { tr4 } from "../../../lib/transformers";

export default defineTemplate({
  id: "ph2-transformers-transmission",
  subject: "physics",
  paper: 2,
  topic: "transformers",
  specRefs: ["6F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "TR4: transmitting electricity",
  ...tr4
});
