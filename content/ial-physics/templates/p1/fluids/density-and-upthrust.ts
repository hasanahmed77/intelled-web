// FL1: density, upthrust, lifting bags. Shared logic: content/ial-physics/lib/fluids.ts.
import { defineTemplate } from "@/features/content/template";
import { fl1 } from "../../../lib/fluids";

export default defineTemplate({
  id: "iph1-fluids-density-and-upthrust",
  subject: "ial-physics",
  paper: 1,
  topic: "fluids",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FL1: density, upthrust, lifting bags",
  ...fl1
});
