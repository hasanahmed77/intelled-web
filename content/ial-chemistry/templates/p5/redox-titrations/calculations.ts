// RT1: iodine-thiosulfate titrations, manganate(VII) concentration from a standard, percentage of iron in tablets. Shared logic: content/ial-chemistry/lib/redoxtitr.ts.
import { defineTemplate } from "@/features/content/template";
import { rt1 } from "../../../lib/redoxtitr";

export default defineTemplate({
  id: "ich5-redox-titr-calculations",
  subject: "ial-chemistry",
  paper: 5,
  topic: "redox-titrations",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RT1: iodine-thiosulfate titrations, manganate(VII) concentration from a standard, percentage of iron in tablets",
  ...rt1
});
