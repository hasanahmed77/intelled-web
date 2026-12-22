// SM4: solutions and solubility (C) (pattern catalogue: states-of-matter.md). Shared logic: content/chemistry/lib/states-of-matter.ts.
import { defineTemplate } from "@/features/content/template";
import { sm4 } from "../../../lib/states-of-matter";

export default defineTemplate({
  id: "ch2-states-of-matter-solubility",
  subject: "chemistry",
  paper: 2,
  topic: "states-of-matter",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SM4: solutions and solubility (C)",
  ...sm4
});
