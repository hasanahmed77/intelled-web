// SM3: diffusion and dilution (pattern catalogue: states-of-matter.md). Shared logic: content/chemistry/lib/states-of-matter.ts.
import { defineTemplate } from "@/features/content/template";
import { sm3 } from "../../../lib/states-of-matter";

export default defineTemplate({
  id: "ch1-states-of-matter-diffusion",
  subject: "chemistry",
  paper: 1,
  topic: "states-of-matter",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SM3: diffusion and dilution",
  ...sm3
});
