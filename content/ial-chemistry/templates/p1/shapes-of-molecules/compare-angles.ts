// SM2: explain the difference in bond angle between two related species. Shared logic: content/ial-chemistry/lib/shapes.ts.
import { defineTemplate } from "@/features/content/template";
import { sm2 } from "../../../lib/shapes";

export default defineTemplate({
  id: "ich1-shapes-compare-angles",
  subject: "ial-chemistry",
  paper: 1,
  topic: "shapes-of-molecules",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SM2: explain the difference in bond angle between two related species",
  ...sm2
});
