// SA1: solubility rules (pattern catalogue: salts.md). Shared logic: content/chemistry/lib/salts.ts.
import { defineTemplate } from "@/features/content/template";
import { sa1 } from "../../../lib/salts";

export default defineTemplate({
  id: "ch2-salts-solubility",
  subject: "chemistry",
  paper: 2,
  topic: "salts",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SA1: solubility rules",
  ...sa1
});
