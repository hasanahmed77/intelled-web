// NA3 thermionic emission and accelerators. Shared logic: content/ial-physics/lib/nuclear4.ts.
import { defineTemplate } from "@/features/content/template";
import { na3 } from "../../../lib/nuclear4";

export default defineTemplate({
  id: "iph4-nuclear-structure-and-accelerators-accelerators",
  subject: "ial-physics",
  paper: 4,
  topic: "nuclear-structure-and-accelerators",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NA3 thermionic emission and accelerators",
  ...na3
});
