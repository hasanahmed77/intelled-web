// AR2: alpha, beta, gamma and neutrons (pattern catalogue: atoms-and-radiation.md). Shared logic: content/physics/lib/atoms-and-radiation.ts.
import { defineTemplate } from "@/features/content/template";
import { ar2 } from "../../../lib/atoms-and-radiation";

export default defineTemplate({
  id: "ph2-atoms-and-radiation-radiation-types",
  subject: "physics",
  paper: 2,
  topic: "atoms-and-radiation",
  specRefs: ["7B"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "AR2: alpha, beta, gamma and neutrons",
  ...ar2
});
