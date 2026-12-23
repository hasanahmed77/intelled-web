// AC2: a change of policy. Shared logic: content/accounting/lib/period.ts.
import { defineTemplate } from "@/features/content/template";
import { ac2 } from "../../../lib/period";

export default defineTemplate({
  id: "ac2-applying-accounting-concepts-change-of-policy",
  subject: "accounting",
  paper: 2,
  topic: "applying-accounting-concepts",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AC2: a change of policy",
  ...ac2
});
