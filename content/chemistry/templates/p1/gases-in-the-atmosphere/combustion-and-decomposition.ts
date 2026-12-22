// GA2: combustion and thermal decomposition (pattern catalogue: gases-in-the-atmosphere.md). Shared logic: content/chemistry/lib/gases-in-the-atmosphere.ts.
import { defineTemplate } from "@/features/content/template";
import { ga2 } from "../../../lib/gases-in-the-atmosphere";

export default defineTemplate({
  id: "ch1-gases-in-the-atmosphere-combustion-and-decomposition",
  subject: "chemistry",
  paper: 1,
  topic: "gases-in-the-atmosphere",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GA2: combustion and thermal decomposition",
  ...ga2
});
