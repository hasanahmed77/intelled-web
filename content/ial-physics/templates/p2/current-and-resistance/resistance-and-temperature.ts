// CR4: resistance of metals and temperature. Shared logic: content/ial-physics/lib/current.ts.
import { defineTemplate } from "@/features/content/template";
import { cr4 } from "../../../lib/current";

export default defineTemplate({
  id: "iph2-current-and-resistance-resistance-and-temperature",
  subject: "ial-physics",
  paper: 2,
  topic: "current-and-resistance",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CR4: resistance of metals and temperature",
  ...cr4
});
