// AB2: end-point colours, apparatus, % uncertainty of a titre and glassware, accuracy versus precision. Shared logic: content/ial-chemistry/lib/titrations.ts.
import { defineTemplate } from "@/features/content/template";
import { ab2 } from "../../../lib/titrations";

export default defineTemplate({
  id: "ich2-titration-technique",
  subject: "ial-chemistry",
  paper: 2,
  topic: "acid-base-titrations",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB2: end-point colours, apparatus, % uncertainty of a titre and glassware, accuracy versus precision",
  ...ab2
});
