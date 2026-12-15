// GA2: temperature, kelvin and absolute zero (pattern catalogue: gases.md). Shared logic: content/physics/lib/gases.ts.
import { defineTemplate } from "@/features/content/template";
import { ga2 } from "../../../lib/gases";

export default defineTemplate({
  id: "ph1-gases-kelvin",
  subject: "physics",
  paper: 1,
  topic: "gases",
  specRefs: ["5E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "GA2: temperature, kelvin and absolute zero",
  ...ga2
});
