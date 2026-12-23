// CH2: racemic mixtures and plane-polarised light, SN1 vs SN2 on one enantiomer, racemic products of nucleophilic addition to C=O. Shared logic: content/ial-chemistry/lib/chirality.ts.
import { defineTemplate } from "@/features/content/template";
import { ch2 } from "../../../lib/chirality";

export default defineTemplate({
  id: "ich4-chirality-optical-activity",
  subject: "ial-chemistry",
  paper: 4,
  topic: "chirality",
  specRefs: ["4H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CH2: racemic mixtures and plane-polarised light, SN1 vs SN2 on one enantiomer, racemic products of nucleophilic addition to C=O",
  ...ch2
});
