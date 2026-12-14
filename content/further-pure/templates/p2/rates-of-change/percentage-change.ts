// RC2: small changes and approximate percentage change (pattern catalogue: rates-of-change.md). Shared logic: content/further-pure/lib/rates.ts.
import { defineTemplate } from "@/features/content/template";
import { rc2 } from "../../../lib/rates";

export default defineTemplate({
  id: "fp2-rates-of-change-percentage-change",
  subject: "further-pure",
  paper: 2,
  topic: "rates-of-change",
  specRefs: ["9G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC2: small changes and approximate percentage change",
  ...rc2
});
