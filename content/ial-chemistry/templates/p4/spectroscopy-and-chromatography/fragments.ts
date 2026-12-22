// SC1: fragment ions with charge for ketones, m/z of acylium and molecular ions, how fragments form. Shared logic: content/ial-chemistry/lib/nmr.ts.
import { defineTemplate } from "@/features/content/template";
import { sc1 } from "../../../lib/nmr";

export default defineTemplate({
  id: "ich4-nmr-fragments",
  subject: "ial-chemistry",
  paper: 4,
  topic: "spectroscopy-and-chromatography",
  specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC1: fragment ions with charge for ketones, m/z of acylium and molecular ions, how fragments form",
  ...sc1
});
