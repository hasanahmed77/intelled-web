// AE1: ester hydrolysis in acid and alkali, amides from acyl chlorides, acyl chlorides with water, pros and cons of the acyl chloride route. Shared logic: content/ial-chemistry/lib/acyl.ts.
import { defineTemplate } from "@/features/content/template";
import { ae1 } from "../../../lib/acyl";

export default defineTemplate({
  id: "ich4-acyl-acyl-esters",
  subject: "ial-chemistry",
  paper: 4,
  topic: "acyl-chlorides-and-esters",
  specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AE1: ester hydrolysis in acid and alkali, amides from acyl chlorides, acyl chlorides with water, pros and cons of the acyl chloride route",
  ...ae1
});
