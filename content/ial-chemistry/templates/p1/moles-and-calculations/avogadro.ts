import { mc1 } from "../../../lib/moles";
import { defineTemplate } from "@/features/content/template";

export default defineTemplate({
  id: "ich1-moles-avogadro",
  subject: "ial-chemistry",
  paper: 1,
  topic: "moles-and-calculations",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MC1: particles, atoms and ions from a mass with the Avogadro constant",
  ...mc1
});
