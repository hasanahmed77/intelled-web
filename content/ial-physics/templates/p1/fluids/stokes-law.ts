// FL2: Stokes' law and terminal velocity. Shared logic: content/ial-physics/lib/fluids.ts.
import { defineTemplate } from "@/features/content/template";
import { fl2 } from "../../../lib/fluids";

export default defineTemplate({
  id: "iph1-fluids-stokes-law",
  subject: "ial-physics",
  paper: 1,
  topic: "fluids",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FL2: Stokes' law and terminal velocity",
  ...fl2
});
