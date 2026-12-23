// MC1 impulse and Newton's second law. Shared logic: content/ial-physics/lib/momentum4.ts.
import { defineTemplate } from "@/features/content/template";
import { mc1 } from "../../../lib/momentum4";

export default defineTemplate({
  id: "iph4-momentum-and-collisions-impulse-and-force",
  subject: "ial-physics",
  paper: 4,
  topic: "momentum-and-collisions",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC1 impulse and Newton's second law",
  ...mc1
});
