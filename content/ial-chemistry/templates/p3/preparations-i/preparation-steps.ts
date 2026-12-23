// PT1: reasons for steps (granules, venting, hydrogencarbonate wash, drying, cooling, water bath), which layer, percentage yield from volume and density. Shared logic: content/ial-chemistry/lib/prep1.ts.
import { defineTemplate } from "@/features/content/template";
import { pt1 } from "../../../lib/prep1";

export default defineTemplate({
  id: "ich3-prep-preparation-steps",
  subject: "ial-chemistry",
  paper: 3,
  topic: "preparations-i",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT1: reasons for steps (granules, venting, hydrogencarbonate wash, drying, cooling, water bath), which layer, percentage yield from volume and density",
  ...pt1
});
