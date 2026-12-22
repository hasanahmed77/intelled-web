// IO4: hazard and risk, reducing the risk from flammable, corrosive and toxic substances. Shared logic: content/ial-chemistry/lib/organic-intro.ts.
import { defineTemplate } from "@/features/content/template";
import { io4 } from "../../../lib/organic-intro";

export default defineTemplate({
  id: "ich1-organic-hazard-risk",
  subject: "ial-chemistry",
  paper: 1,
  topic: "introductory-organic",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IO4: hazard and risk, reducing the risk from flammable, corrosive and toxic substances",
  ...io4
});
