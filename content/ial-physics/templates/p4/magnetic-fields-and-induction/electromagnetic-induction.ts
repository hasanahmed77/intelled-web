// MI3 electromagnetic induction. Shared logic: content/ial-physics/lib/magnetism4.ts.
import { defineTemplate } from "@/features/content/template";
import { mi3 } from "../../../lib/magnetism4";

export default defineTemplate({
  id: "iph4-magnetic-fields-and-induction-electromagnetic-induction",
  subject: "ial-physics",
  paper: 4,
  topic: "magnetic-fields-and-induction",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MI3 electromagnetic induction",
  ...mi3
});
