// NA1 nucleon and proton numbers. Shared logic: content/ial-physics/lib/nuclear4.ts.
import { defineTemplate } from "@/features/content/template";
import { na1 } from "../../../lib/nuclear4";

export default defineTemplate({
  id: "iph4-nuclear-structure-and-accelerators-nucleon-and-proton-numbers",
  subject: "ial-physics",
  paper: 4,
  topic: "nuclear-structure-and-accelerators",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NA1 nucleon and proton numbers",
  ...na1
});
