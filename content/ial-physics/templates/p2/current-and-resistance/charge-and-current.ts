// CR1: charge, current, electrons per second. Shared logic: content/ial-physics/lib/current.ts.
import { defineTemplate } from "@/features/content/template";
import { cr1 } from "../../../lib/current";

export default defineTemplate({
  id: "iph2-current-and-resistance-charge-and-current",
  subject: "ial-physics",
  paper: 2,
  topic: "current-and-resistance",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CR1: charge, current, electrons per second",
  ...cr1
});
