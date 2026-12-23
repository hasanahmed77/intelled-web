// PD1: potential dividers with thermistors. Shared logic: content/ial-physics/lib/dividers.ts.
import { defineTemplate } from "@/features/content/template";
import { pd1 } from "../../../lib/dividers";

export default defineTemplate({
  id: "iph2-potential-dividers-and-emf-potential-dividers",
  subject: "ial-physics",
  paper: 2,
  topic: "potential-dividers-and-emf",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PD1: potential dividers with thermistors",
  ...pd1
});
