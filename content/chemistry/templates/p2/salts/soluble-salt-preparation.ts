// SA3: preparing a soluble salt (pattern catalogue: salts.md). Shared logic: content/chemistry/lib/salts.ts.
import { defineTemplate } from "@/features/content/template";
import { sa3 } from "../../../lib/salts";

export default defineTemplate({
  id: "ch2-salts-soluble-salt-preparation",
  subject: "chemistry",
  paper: 2,
  topic: "salts",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SA3: preparing a soluble salt",
  ...sa3
});
