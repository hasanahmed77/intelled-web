// AR5: detecting radiation safely (pattern catalogue: atoms-and-radiation.md). Shared logic: content/physics/lib/atoms-and-radiation.ts.
import { defineTemplate } from "@/features/content/template";
import { ar5 } from "../../../lib/atoms-and-radiation";

export default defineTemplate({
  id: "ph2-atoms-and-radiation-detecting-safely",
  subject: "physics",
  paper: 2,
  topic: "atoms-and-radiation",
  specRefs: ["7B"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "AR5: detecting radiation safely",
  ...ar5
});
