// PT1: electronic configuration, groups and periods (pattern catalogue: periodic-table.md). Shared logic: content/chemistry/lib/periodic-table.ts.
import { defineTemplate } from "@/features/content/template";
import { pt1 } from "../../../lib/periodic-table";

export default defineTemplate({
  id: "ch1-periodic-table-electronic-configuration",
  subject: "chemistry",
  paper: 1,
  topic: "periodic-table",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT1: electronic configuration, groups and periods",
  ...pt1
});
