// MO1: principle of moments (seesaw, plank with its own weight, bridge on two supports). Shared logic: content/ial-physics/lib/moments.ts.
import { defineTemplate } from "@/features/content/template";
import { mo1 } from "../../../lib/moments";

export default defineTemplate({
  id: "iph1-moments-principle-of-moments",
  subject: "ial-physics",
  paper: 1,
  topic: "moments",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MO1: principle of moments (seesaw, plank with its own weight, bridge on two supports)",
  ...mo1
});
