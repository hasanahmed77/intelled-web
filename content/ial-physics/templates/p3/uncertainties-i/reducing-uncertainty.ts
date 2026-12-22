// UN2: reducing the percentage uncertainty. Shared logic: content/ial-physics/lib/practical1.ts.
import { defineTemplate } from "@/features/content/template";
import { un2u3 } from "../../../lib/practical1";

export default defineTemplate({
  id: "iph3-uncertainties-i-reducing-uncertainty",
  subject: "ial-physics",
  paper: 3,
  topic: "uncertainties-i",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "UN2: reducing the percentage uncertainty",
  ...un2u3
});
