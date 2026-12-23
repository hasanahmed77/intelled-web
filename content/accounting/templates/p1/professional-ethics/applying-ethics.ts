// PE2: applying the principles and the public interest. Shared logic: content/accounting/lib/ethics.ts.
import { defineTemplate } from "@/features/content/template";
import { pe2 } from "../../../lib/ethics";

export default defineTemplate({
  id: "ac1-professional-ethics-applying-ethics",
  subject: "accounting",
  paper: 1,
  topic: "professional-ethics",
  specRefs: ["1F","1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PE2: applying the principles and the public interest",
  ...pe2
});
