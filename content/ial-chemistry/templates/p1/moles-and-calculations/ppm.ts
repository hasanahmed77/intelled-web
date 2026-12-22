import { mc5 } from "../../../lib/moles";
import { defineTemplate } from "@/features/content/template";

export default defineTemplate({
  id: "ich1-moles-ppm",
  subject: "ial-chemistry",
  paper: 1,
  topic: "moles-and-calculations",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC5: parts per million by volume and by mass",
  ...mc5
});
