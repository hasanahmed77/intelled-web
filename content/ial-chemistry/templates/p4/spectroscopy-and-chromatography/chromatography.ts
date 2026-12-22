// SC3: Rf values, identifying substances on a TLC plate, retention on a polar GC column, carrier gas and GC-MS. Shared logic: content/ial-chemistry/lib/nmr.ts.
import { defineTemplate } from "@/features/content/template";
import { sc3 } from "../../../lib/nmr";

export default defineTemplate({
  id: "ich4-nmr-chromatography",
  subject: "ial-chemistry",
  paper: 4,
  topic: "spectroscopy-and-chromatography",
  specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC3: Rf values, identifying substances on a TLC plate, retention on a polar GC column, carrier gas and GC-MS",
  ...sc3
});
