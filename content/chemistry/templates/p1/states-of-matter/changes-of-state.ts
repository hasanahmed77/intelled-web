// SM1–SM2: particles in each state, changes of state and state symbols (pattern catalogue: states-of-matter.md). Shared logic: content/chemistry/lib/states-of-matter.ts.
import { defineTemplate } from "@/features/content/template";
import { sm1 } from "../../../lib/states-of-matter";

export default defineTemplate({
  id: "ch1-states-of-matter-changes-of-state",
  subject: "chemistry",
  paper: 1,
  topic: "states-of-matter",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SM1–SM2: particles in each state, changes of state and state symbols",
  ...sm1
});
