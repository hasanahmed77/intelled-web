// UC2 compounding uncertainties. Shared logic: content/ial-physics/lib/practical2.ts.
import { defineTemplate } from "@/features/content/template";
import { uc2 } from "../../../lib/practical2";

export default defineTemplate({
  id: "iph6-uncertainties-ii-compounding-uncertainties",
  subject: "ial-physics",
  paper: 6,
  topic: "uncertainties-ii",
  specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "UC2 compounding uncertainties",
  ...uc2
});
