// PD2: e.m.f. and internal resistance (core practical 8). Shared logic: content/ial-physics/lib/dividers.ts.
import { defineTemplate } from "@/features/content/template";
import { pd2 } from "../../../lib/dividers";

export default defineTemplate({
  id: "iph2-potential-dividers-and-emf-emf-and-internal-resistance",
  subject: "ial-physics",
  paper: 2,
  topic: "potential-dividers-and-emf",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PD2: e.m.f. and internal resistance (core practical 8)",
  ...pd2
});
