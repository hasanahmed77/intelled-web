// CO3: explain the concept in a situation. Shared logic: content/accounting/lib/concepts.ts.
import { defineTemplate } from "@/features/content/template";
import { co3 } from "../../../lib/concepts";

export default defineTemplate({
  id: "ac1-accounting-concepts-explain-the-concept",
  subject: "accounting",
  paper: 1,
  topic: "accounting-concepts",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO3: explain the concept in a situation",
  ...co3
});
