// MO2: centre of gravity, hanging objects, ladder against a wall. Shared logic: content/ial-physics/lib/moments.ts.
import { defineTemplate } from "@/features/content/template";
import { mo2 } from "../../../lib/moments";

export default defineTemplate({
  id: "iph1-moments-centre-of-gravity",
  subject: "ial-physics",
  paper: 1,
  topic: "moments",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MO2: centre of gravity, hanging objects, ladder against a wall",
  ...mo2
});
