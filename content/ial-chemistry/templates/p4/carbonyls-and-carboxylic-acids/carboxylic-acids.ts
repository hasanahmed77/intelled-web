// CC3: acyl chlorides from PCl5, nitrile hydrolysis in acid or alkali, reduction of acids, deducing a structure from test results. Shared logic: content/ial-chemistry/lib/carbonyls.ts.
import { defineTemplate } from "@/features/content/template";
import { cc3 } from "../../../lib/carbonyls";

export default defineTemplate({
  id: "ich4-carbonyls-carboxylic-acids",
  subject: "ial-chemistry",
  paper: 4,
  topic: "carbonyls-and-carboxylic-acids",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CC3: acyl chlorides from PCl5, nitrile hydrolysis in acid or alkali, reduction of acids, deducing a structure from test results",
  ...cc3
});
