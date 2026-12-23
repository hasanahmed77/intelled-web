// EF2 uniform fields between plates. Shared logic: content/ial-physics/lib/efields.ts.
import { defineTemplate } from "@/features/content/template";
import { ef2 } from "../../../lib/efields";

export default defineTemplate({
  id: "iph4-electric-fields-uniform-fields",
  subject: "ial-physics",
  paper: 4,
  topic: "electric-fields",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF2 uniform fields between plates",
  ...ef2
});
