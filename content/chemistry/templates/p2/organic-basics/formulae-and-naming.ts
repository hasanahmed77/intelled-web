// OB1: formulae and naming (pattern catalogue: organic-basics.md). Shared logic: content/chemistry/lib/organic-basics.ts.
import { defineTemplate } from "@/features/content/template";
import { ob1 } from "../../../lib/organic-basics";

export default defineTemplate({
  id: "ch2-organic-basics-formulae-and-naming",
  subject: "chemistry",
  paper: 2,
  topic: "organic-basics",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OB1: formulae and naming",
  ...ob1
});
