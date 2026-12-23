// SS2: stationary waves on a string. Shared logic: content/ial-physics/lib/superposition.ts.
import { defineTemplate } from "@/features/content/template";
import { ss2 } from "../../../lib/superposition";

export default defineTemplate({
  id: "iph2-superposition-and-stationary-waves-stationary-waves",
  subject: "ial-physics",
  paper: 2,
  topic: "superposition-and-stationary-waves",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SS2: stationary waves on a string",
  ...ss2
});
