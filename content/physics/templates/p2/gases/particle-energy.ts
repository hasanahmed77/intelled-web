// GA5: kinetic energy of gas particles (pattern catalogue: gases.md). Shared logic: content/physics/lib/gases.ts.
import { defineTemplate } from "@/features/content/template";
import { ga5 } from "../../../lib/gases";

export default defineTemplate({
  id: "ph2-gases-particle-energy",
  subject: "physics",
  paper: 2,
  topic: "gases",
  specRefs: ["5E"],
  difficulties: ["hard"],
  status: "approved",
  modelledOn: "GA5: kinetic energy of gas particles",
  ...ga5
});
