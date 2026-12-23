// BO1: public or private sector. Shared logic: content/accounting/lib/organisations.ts.
import { defineTemplate } from "@/features/content/template";
import { bo1 } from "../../../lib/organisations";

export default defineTemplate({
  id: "ac1-business-organisations-sectors",
  subject: "accounting",
  paper: 1,
  topic: "business-organisations",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BO1: public or private sector",
  ...bo1
});
