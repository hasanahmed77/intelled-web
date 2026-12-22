// WE1: work done by a force, at an angle, against resistance. Shared logic: content/ial-physics/lib/energy.ts.
import { defineTemplate } from "@/features/content/template";
import { we1 } from "../../../lib/energy";

export default defineTemplate({
  id: "iph1-work-energy-and-power-work-done",
  subject: "ial-physics",
  paper: 1,
  topic: "work-energy-and-power",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WE1: work done by a force, at an angle, against resistance",
  ...we1
});
