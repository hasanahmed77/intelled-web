// CO1: name the concept. Shared logic: content/accounting/lib/concepts.ts.
import { defineTemplate } from "@/features/content/template";
import { co1 } from "../../../lib/concepts";

export default defineTemplate({
  id: "ac1-accounting-concepts-name-the-concept",
  subject: "accounting",
  paper: 1,
  topic: "accounting-concepts",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO1: name the concept",
  ...co1
});
