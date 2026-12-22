// TC1: indicator choice for each titration type, acid concentration from the equivalence point, pH = pKa at half-neutralisation, pH after excess alkali. Shared logic: content/ial-chemistry/lib/buffers.ts.
import { defineTemplate } from "@/features/content/template";
import { tc1 } from "../../../lib/buffers";

export default defineTemplate({
  id: "ich4-buffers-curves-indicators",
  subject: "ial-chemistry",
  paper: 4,
  topic: "titration-curves-and-buffers",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TC1: indicator choice for each titration type, acid concentration from the equivalence point, pH = pKa at half-neutralisation, pH after excess alkali",
  ...tc1
});
