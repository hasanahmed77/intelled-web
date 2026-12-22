// AE2: condensation polymerisation, small molecule lost, biodegradation, repeat units, number of repeat units from Mr. Shared logic: content/ial-chemistry/lib/acyl.ts.
import { defineTemplate } from "@/features/content/template";
import { ae2 } from "../../../lib/acyl";

export default defineTemplate({
  id: "ich4-acyl-polyesters",
  subject: "ial-chemistry",
  paper: 4,
  topic: "acyl-chlorides-and-esters",
  specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AE2: condensation polymerisation, small molecule lost, biodegradation, repeat units, number of repeat units from Mr",
  ...ae2
});
