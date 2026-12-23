// SS3: v = √(T/μ) (core practical 5). Shared logic: content/ial-physics/lib/superposition.ts.
import { defineTemplate } from "@/features/content/template";
import { ss3 } from "../../../lib/superposition";

export default defineTemplate({
  id: "iph2-superposition-and-stationary-waves-waves-on-strings",
  subject: "ial-physics",
  paper: 2,
  topic: "superposition-and-stationary-waves",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SS3: v = √(T/μ) (core practical 5)",
  ...ss3
});
