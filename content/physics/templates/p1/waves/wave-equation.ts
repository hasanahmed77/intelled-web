// WV3: v = f λ and f = 1/T (pattern catalogue: waves.md). Shared logic: content/physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wv3 } from "../../../lib/waves";

export default defineTemplate({
  id: "ph1-waves-wave-equation",
  subject: "physics",
  paper: 1,
  topic: "waves",
  specRefs: ["3A", "3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WV3: v = f λ and f = 1/T",
  ...wv3
});
