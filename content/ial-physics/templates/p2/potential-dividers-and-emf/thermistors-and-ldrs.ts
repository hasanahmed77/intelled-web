// PD3: thermistors and LDRs. Shared logic: content/ial-physics/lib/dividers.ts.
import { defineTemplate } from "@/features/content/template";
import { pd3 } from "../../../lib/dividers";

export default defineTemplate({
  id: "iph2-potential-dividers-and-emf-thermistors-and-ldrs",
  subject: "ial-physics",
  paper: 2,
  topic: "potential-dividers-and-emf",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PD3: thermistors and LDRs",
  ...pd3
});
