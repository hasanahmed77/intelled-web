// UN1: mean and percentage uncertainty. Shared logic: content/ial-physics/lib/practical1.ts.
import { defineTemplate } from "@/features/content/template";
import { un1u3 } from "../../../lib/practical1";

export default defineTemplate({
  id: "iph3-uncertainties-i-mean-and-percentage-uncertainty",
  subject: "ial-physics",
  paper: 3,
  topic: "uncertainties-i",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "UN1: mean and percentage uncertainty",
  ...un1u3
});
