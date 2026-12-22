// RS3: rusting and its prevention (pattern catalogue: reactivity-series.md). Shared logic: content/chemistry/lib/reactivity-series.ts.
import { defineTemplate } from "@/features/content/template";
import { rs3 } from "../../../lib/reactivity-series";

export default defineTemplate({
  id: "ch2-reactivity-series-rusting",
  subject: "chemistry",
  paper: 2,
  topic: "reactivity-series",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RS3: rusting and its prevention",
  ...rs3
});
