import { mc4 } from "../../../lib/moles";
import { defineTemplate } from "@/features/content/template";

export default defineTemplate({
  id: "ich1-moles-ideal-gas",
  subject: "ial-chemistry",
  paper: 1,
  topic: "moles-and-calculations",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC4: pV = nRT with unit conversions",
  ...mc4
});
