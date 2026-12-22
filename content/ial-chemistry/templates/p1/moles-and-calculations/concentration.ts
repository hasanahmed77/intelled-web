import { mc2 } from "../../../lib/moles";
import { defineTemplate } from "@/features/content/template";

export default defineTemplate({
  id: "ich1-moles-concentration",
  subject: "ial-chemistry",
  paper: 1,
  topic: "moles-and-calculations",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC2: concentration in mol dm-3 and g dm-3, ion concentrations, hydrated salts",
  ...mc2
});
