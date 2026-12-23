// MI2 force on a current. Shared logic: content/ial-physics/lib/magnetism4.ts.
import { defineTemplate } from "@/features/content/template";
import { mi2 } from "../../../lib/magnetism4";

export default defineTemplate({
  id: "iph4-magnetic-fields-and-induction-force-on-a-current",
  subject: "ial-physics",
  paper: 4,
  topic: "magnetic-fields-and-induction",
  specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MI2 force on a current",
  ...mi2
});
