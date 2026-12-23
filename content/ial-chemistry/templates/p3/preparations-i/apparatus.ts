// PT2: naming techniques and their uses, reflux versus distillation for oxidising propan-1-ol, errors in a distillation set-up. Shared logic: content/ial-chemistry/lib/prep1.ts.
import { defineTemplate } from "@/features/content/template";
import { pt2 } from "../../../lib/prep1";

export default defineTemplate({
  id: "ich3-prep-apparatus",
  subject: "ial-chemistry",
  paper: 3,
  topic: "preparations-i",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT2: naming techniques and their uses, reflux versus distillation for oxidising propan-1-ol, errors in a distillation set-up",
  ...pt2
});
