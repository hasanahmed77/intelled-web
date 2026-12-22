import { mc3 } from "../../../lib/moles";
import { defineTemplate } from "@/features/content/template";

export default defineTemplate({
  id: "ich1-moles-reacting-masses",
  subject: "ial-chemistry",
  paper: 1,
  topic: "moles-and-calculations",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC3: reacting masses, gas volumes at r.t.p., purity from a gas volume, combustion volumes",
  ...mc3
});
