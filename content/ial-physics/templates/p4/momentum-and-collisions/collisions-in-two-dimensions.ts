// MC2 collisions in two dimensions. Shared logic: content/ial-physics/lib/momentum4.ts.
import { defineTemplate } from "@/features/content/template";
import { mc2 } from "../../../lib/momentum4";

export default defineTemplate({
  id: "iph4-momentum-and-collisions-collisions-in-two-dimensions",
  subject: "ial-physics",
  paper: 4,
  topic: "momentum-and-collisions",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC2 collisions in two dimensions",
  ...mc2
});
