// GA1: how gas particles exert pressure (pattern catalogue: gases.md). Shared logic: content/physics/lib/gases.ts.
import { defineTemplate } from "@/features/content/template";
import { ga1 } from "../../../lib/gases";

export default defineTemplate({
  id: "ph2-gases-pressure-particles",
  subject: "physics",
  paper: 2,
  topic: "gases",
  specRefs: ["5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GA1: how gas particles exert pressure",
  ...ga1
});
