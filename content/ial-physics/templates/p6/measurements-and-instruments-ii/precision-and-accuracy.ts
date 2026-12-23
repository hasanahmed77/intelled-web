// MI3 precision, accuracy and sensitivity. Shared logic: content/ial-physics/lib/practical2.ts.
import { defineTemplate } from "@/features/content/template";
import { mi3 } from "../../../lib/practical2";

export default defineTemplate({
  id: "iph6-measurements-and-instruments-ii-precision-and-accuracy",
  subject: "ial-physics",
  paper: 6,
  topic: "measurements-and-instruments-ii",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MI3 precision, accuracy and sensitivity",
  ...mi3
});
