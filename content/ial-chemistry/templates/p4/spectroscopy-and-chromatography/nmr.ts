// SC2: number of 13C peaks, 1H peaks and area ratios, splitting patterns by the n+1 rule, comparing isomers' spectra. Shared logic: content/ial-chemistry/lib/nmr.ts.
import { defineTemplate } from "@/features/content/template";
import { sc2 } from "../../../lib/nmr";

export default defineTemplate({
  id: "ich4-nmr-nmr",
  subject: "ial-chemistry",
  paper: 4,
  topic: "spectroscopy-and-chromatography",
  specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC2: number of 13C peaks, 1H peaks and area ratios, splitting patterns by the n+1 rule, comparing isomers' spectra",
  ...sc2
});
