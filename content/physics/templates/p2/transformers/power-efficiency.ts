// TR3: power and efficiency, VpIp = VsIs (pattern catalogue: transformers.md). Shared logic: content/physics/lib/transformers.ts.
import { defineTemplate } from "@/features/content/template";
import { tr3 } from "../../../lib/transformers";

export default defineTemplate({
  id: "ph2-transformers-power-efficiency",
  subject: "physics",
  paper: 2,
  topic: "transformers",
  specRefs: ["6F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "TR3: power and efficiency, VpIp = VsIs",
  ...tr3
});
