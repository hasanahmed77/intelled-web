// EF1 Coulomb's law and radial fields. Shared logic: content/ial-physics/lib/efields.ts.
import { defineTemplate } from "@/features/content/template";
import { ef1 } from "../../../lib/efields";

export default defineTemplate({
  id: "iph4-electric-fields-coulombs-law",
  subject: "ial-physics",
  paper: 4,
  topic: "electric-fields",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF1 Coulomb's law and radial fields",
  ...ef1
});
