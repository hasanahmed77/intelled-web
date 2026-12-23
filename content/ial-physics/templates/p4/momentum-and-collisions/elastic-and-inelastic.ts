// MC3 elastic and inelastic collisions. Shared logic: content/ial-physics/lib/momentum4.ts.
import { defineTemplate } from "@/features/content/template";
import { mc3 } from "../../../lib/momentum4";

export default defineTemplate({
  id: "iph4-momentum-and-collisions-elastic-and-inelastic",
  subject: "ial-physics",
  paper: 4,
  topic: "momentum-and-collisions",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC3 elastic and inelastic collisions",
  ...mc3
});
