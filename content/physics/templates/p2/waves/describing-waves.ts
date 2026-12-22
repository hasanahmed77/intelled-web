// WV1: describing waves (pattern catalogue: waves.md). Shared logic: content/physics/lib/waves.ts.
import { defineTemplate } from "@/features/content/template";
import { wv1 } from "../../../lib/waves";

export default defineTemplate({
  id: "ph2-waves-describing-waves",
  subject: "physics",
  paper: 2,
  topic: "waves",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "WV1: describing waves",
  ...wv1
});
