// RC1: connected rates of change with the chain rule (pattern catalogue: rates-of-change.md). Shared logic: content/further-pure/lib/rates.ts.
import { defineTemplate } from "@/features/content/template";
import { rc1 } from "../../../lib/rates";

export default defineTemplate({
  id: "fp1-rates-of-change-connected-rates",
  subject: "further-pure",
  paper: 1,
  topic: "rates-of-change",
  specRefs: ["9G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC1: connected rates of change with the chain rule",
  ...rc1
});
