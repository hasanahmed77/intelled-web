// ON3: diazotisation reagents and temperature, coupling in alkali, the four-step route to an azo dye. Shared logic: content/ial-chemistry/lib/orgn.ts.
import { defineTemplate } from "@/features/content/template";
import { on3 } from "../../../lib/orgn";

export default defineTemplate({
  id: "ich5-orgn-azo-dyes",
  subject: "ial-chemistry",
  paper: 5,
  topic: "organic-nitrogen",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ON3: diazotisation reagents and temperature, coupling in alkali, the four-step route to an azo dye",
  ...on3
});
