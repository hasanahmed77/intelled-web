// CO2: apply the concept. Shared logic: content/accounting/lib/concepts.ts.
import { defineTemplate } from "@/features/content/template";
import { co2 } from "../../../lib/concepts";

export default defineTemplate({
  id: "ac1-accounting-concepts-apply-the-concept",
  subject: "accounting",
  paper: 1,
  topic: "accounting-concepts",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO2: apply the concept",
  ...co2
});
