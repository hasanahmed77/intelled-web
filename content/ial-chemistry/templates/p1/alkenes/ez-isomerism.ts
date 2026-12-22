// AL1: which alkenes have E–Z isomers and why not, E or Z from priorities, E–Z vs cis–trans. Shared logic: content/ial-chemistry/lib/alkenes.ts.
import { defineTemplate } from "@/features/content/template";
import { al1 } from "../../../lib/alkenes";

export default defineTemplate({
  id: "ich1-alkenes-ez-isomerism",
  subject: "ial-chemistry",
  paper: 1,
  topic: "alkenes",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AL1: which alkenes have E–Z isomers and why not, E or Z from priorities, E–Z vs cis–trans",
  ...al1
});
