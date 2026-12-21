// AR4: ionising, penetrating and range (pattern catalogue: atoms-and-radiation.md). Shared logic: content/physics/lib/atoms-and-radiation.ts.
import { defineTemplate } from "@/features/content/template";
import { ar4 } from "../../../lib/atoms-and-radiation";

export default defineTemplate({
  id: "ph1-atoms-and-radiation-properties",
  subject: "physics",
  paper: 1,
  topic: "atoms-and-radiation",
  specRefs: ["7B"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "AR4: ionising, penetrating and range",
  ...ar4
});
