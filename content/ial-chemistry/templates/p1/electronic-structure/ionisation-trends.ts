// IE2: the group from successive energies, trends across a period and down a group, the Mg/Al and P/S anomalies. Shared logic: content/ial-chemistry/lib/electronic.ts.
import { defineTemplate } from "@/features/content/template";
import { ie2 } from "../../../lib/electronic";

export default defineTemplate({
  id: "ich1-electronic-ionisation-trends",
  subject: "ial-chemistry",
  paper: 1,
  topic: "electronic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IE2: the group from successive energies, trends across a period and down a group, the Mg/Al and P/S anomalies",
  ...ie2
});
