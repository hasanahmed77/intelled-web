// RT2: starch and end-point colours, acid for manganate(VII), self-indicating titrant, percentage uncertainty of a titre. Shared logic: content/ial-chemistry/lib/redoxtitr.ts.
import { defineTemplate } from "@/features/content/template";
import { rt2 } from "../../../lib/redoxtitr";

export default defineTemplate({
  id: "ich5-redox-titr-practical",
  subject: "ial-chemistry",
  paper: 5,
  topic: "redox-titrations",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RT2: starch and end-point colours, acid for manganate(VII), self-indicating titrant, percentage uncertainty of a titre",
  ...rt2
});
