// PT4: reagents for A level preparations, temperature control and excess reagent, yield of a nitration from volume and density, side-reaction equations. Shared logic: content/ial-chemistry/lib/prep2.ts.
import { defineTemplate } from "@/features/content/template";
import { pt4 } from "../../../lib/prep2";

export default defineTemplate({
  id: "ich6-prep-preparations",
  subject: "ial-chemistry",
  paper: 6,
  topic: "preparations-ii",
  specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT4: reagents for A level preparations, temperature control and excess reagent, yield of a nitration from volume and density, side-reaction equations",
  ...pt4
});
