// MS2: absorptions in one compound but not another, IR change on oxidation, expected absorptions and telling compounds apart. Shared logic: content/ial-chemistry/lib/spectra.ts.
import { defineTemplate } from "@/features/content/template";
import { ms2 } from "../../../lib/spectra";

export default defineTemplate({
  id: "ich2-spectra-infrared",
  subject: "ial-chemistry",
  paper: 2,
  topic: "mass-spectra-and-ir",
  specRefs: ["2L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS2: absorptions in one compound but not another, IR change on oxidation, expected absorptions and telling compounds apart",
  ...ms2
});
