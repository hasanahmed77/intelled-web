// EF3 field lines, equipotentials and potential. Shared logic: content/ial-physics/lib/efields.ts.
import { defineTemplate } from "@/features/content/template";
import { ef3 } from "../../../lib/efields";

export default defineTemplate({
  id: "iph4-electric-fields-field-lines-and-potential",
  subject: "ial-physics",
  paper: 4,
  topic: "electric-fields",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF3 field lines, equipotentials and potential",
  ...ef3
});
