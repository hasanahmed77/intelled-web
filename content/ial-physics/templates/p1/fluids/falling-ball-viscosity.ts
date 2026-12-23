// FL3: falling-ball viscosity (core practical 2). Shared logic: content/ial-physics/lib/fluids.ts.
import { defineTemplate } from "@/features/content/template";
import { fl3 } from "../../../lib/fluids";

export default defineTemplate({
  id: "iph1-fluids-falling-ball-viscosity",
  subject: "ial-physics",
  paper: 1,
  topic: "fluids",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FL3: falling-ball viscosity (core practical 2)",
  ...fl3
});
