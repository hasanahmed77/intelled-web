// WE2: kinetic and gravitational potential energy, slides with and without friction. Shared logic: content/ial-physics/lib/energy.ts.
import { defineTemplate } from "@/features/content/template";
import { we2 } from "../../../lib/energy";

export default defineTemplate({
  id: "iph1-work-energy-and-power-kinetic-and-potential-energy",
  subject: "ial-physics",
  paper: 1,
  topic: "work-energy-and-power",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WE2: kinetic and gravitational potential energy, slides with and without friction",
  ...we2
});
