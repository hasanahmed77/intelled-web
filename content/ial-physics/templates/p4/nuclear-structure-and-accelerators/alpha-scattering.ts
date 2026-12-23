// NA2 alpha scattering. Shared logic: content/ial-physics/lib/nuclear4.ts.
import { defineTemplate } from "@/features/content/template";
import { na2 } from "../../../lib/nuclear4";

export default defineTemplate({
  id: "iph4-nuclear-structure-and-accelerators-alpha-scattering",
  subject: "ial-physics",
  paper: 4,
  topic: "nuclear-structure-and-accelerators",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NA2 alpha scattering",
  ...na2
});
