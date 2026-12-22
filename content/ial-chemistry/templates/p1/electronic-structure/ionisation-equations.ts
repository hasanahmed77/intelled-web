// IE1: ionisation energy equations, the definition, electron affinity vs ionisation. Shared logic: content/ial-chemistry/lib/electronic.ts.
import { defineTemplate } from "@/features/content/template";
import { ie1 } from "../../../lib/electronic";

export default defineTemplate({
  id: "ich1-electronic-ionisation-equations",
  subject: "ial-chemistry",
  paper: 1,
  topic: "electronic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IE1: ionisation energy equations, the definition, electron affinity vs ionisation",
  ...ie1
});
