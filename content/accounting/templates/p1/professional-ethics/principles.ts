// PE1: name the principle. Shared logic: content/accounting/lib/ethics.ts.
import { defineTemplate } from "@/features/content/template";
import { pe1 } from "../../../lib/ethics";

export default defineTemplate({
  id: "ac1-professional-ethics-principles",
  subject: "accounting",
  paper: 1,
  topic: "professional-ethics",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PE1: name the principle",
  ...pe1
});
