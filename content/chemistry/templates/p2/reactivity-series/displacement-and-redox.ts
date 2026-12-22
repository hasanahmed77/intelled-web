// RS2: displacement and redox (pattern catalogue: reactivity-series.md). Shared logic: content/chemistry/lib/reactivity-series.ts.
import { defineTemplate } from "@/features/content/template";
import { rs2 } from "../../../lib/reactivity-series";

export default defineTemplate({
  id: "ch2-reactivity-series-displacement-and-redox",
  subject: "chemistry",
  paper: 2,
  topic: "reactivity-series",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RS2: displacement and redox",
  ...rs2
});
