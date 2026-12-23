// PL1: method, instruments and measurements. Shared logic: content/ial-physics/lib/practical1.ts.
import { defineTemplate } from "@/features/content/template";
import { pl1u3 } from "../../../lib/practical1";

export default defineTemplate({
  id: "iph3-planning-i-method-and-measurements",
  subject: "ial-physics",
  paper: 3,
  topic: "planning-i",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PL1: method, instruments and measurements",
  ...pl1u3
});
