// RP3: plane polarisation, filters, aerials. Shared logic: content/ial-physics/lib/optics.ts.
import { defineTemplate } from "@/features/content/template";
import { rp3 } from "../../../lib/optics";

export default defineTemplate({
  id: "iph2-refraction-and-polarisation-polarisation",
  subject: "ial-physics",
  paper: 2,
  topic: "refraction-and-polarisation",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RP3: plane polarisation, filters, aerials",
  ...rp3
});
