// PT2–PT3: metals, non-metals, oxides and noble gases (pattern catalogue: periodic-table.md). Shared logic: content/chemistry/lib/periodic-table.ts.
import { defineTemplate } from "@/features/content/template";
import { pt2 } from "../../../lib/periodic-table";

export default defineTemplate({
  id: "ch1-periodic-table-metals-and-non-metals",
  subject: "chemistry",
  paper: 1,
  topic: "periodic-table",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT2–PT3: metals, non-metals, oxides and noble gases",
  ...pt2
});
