// UC1 percentage uncertainty. Shared logic: content/ial-physics/lib/practical2.ts.
import { defineTemplate } from "@/features/content/template";
import { un1u6 } from "../../../lib/practical2";

export default defineTemplate({
  id: "iph6-uncertainties-ii-percentage-uncertainty",
  subject: "ial-physics",
  paper: 6,
  topic: "uncertainties-ii",
  specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "UC1 percentage uncertainty",
  ...un1u6
});
