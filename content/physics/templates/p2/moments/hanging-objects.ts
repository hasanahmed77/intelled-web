// MT5: equilibrium and centre of gravity (no arrow drawn) (pattern catalogue: moments.md). Shared logic: content/physics/lib/moments.ts.
import { defineTemplate } from "@/features/content/template";
import { mt5 } from "../../../lib/moments";

export default defineTemplate({
  id: "ph2-moments-hanging-objects",
  subject: "physics",
  paper: 2,
  topic: "moments",
  specRefs: ["1I"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "MT5: equilibrium and centre of gravity (no arrow drawn)",
  ...mt5
});
