// AR3: nuclear equations (pattern catalogue: atoms-and-radiation.md). Shared logic: content/physics/lib/atoms-and-radiation.ts.
import { defineTemplate } from "@/features/content/template";
import { ar3 } from "../../../lib/atoms-and-radiation";

export default defineTemplate({
  id: "ph2-atoms-and-radiation-nuclear-equations",
  subject: "physics",
  paper: 2,
  topic: "atoms-and-radiation",
  specRefs: ["7B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR3: nuclear equations",
  ...ar3
});
