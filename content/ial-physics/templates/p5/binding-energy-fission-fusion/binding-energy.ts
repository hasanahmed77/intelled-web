// BE1 binding energy and mass defect. Shared logic: content/ial-physics/lib/nuclear5.ts.
import { defineTemplate } from "@/features/content/template";
import { be1 } from "../../../lib/nuclear5";

export default defineTemplate({
  id: "iph5-binding-energy-fission-fusion-binding-energy",
  subject: "ial-physics",
  paper: 5,
  topic: "binding-energy-fission-fusion",
  specRefs: ["5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BE1 binding energy and mass defect",
  ...be1
});
