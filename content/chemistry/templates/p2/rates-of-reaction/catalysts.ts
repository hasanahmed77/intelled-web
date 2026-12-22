// RR3: catalysts and reaction profiles (pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/rates-of-reaction.ts.
import { defineTemplate } from "@/features/content/template";
import { rr3Profile } from "../../../lib/rates-of-reaction";

export default defineTemplate({
  id: "ch2-rates-of-reaction-catalysts",
  subject: "chemistry",
  paper: 2,
  topic: "rates-of-reaction",
  specRefs: ["3C", "3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RR3: catalysts and reaction profiles",
  ...rr3Profile
});
