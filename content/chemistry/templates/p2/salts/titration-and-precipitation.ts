// SA4: salts by titration and precipitation (C) (pattern catalogue: salts.md). Shared logic: content/chemistry/lib/salts.ts.
import { defineTemplate } from "@/features/content/template";
import { sa4 } from "../../../lib/salts";

export default defineTemplate({
  id: "ch2-salts-titration-and-precipitation",
  subject: "chemistry",
  paper: 2,
  topic: "salts",
  specRefs: ["2K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SA4: salts by titration and precipitation (C)",
  ...sa4
});
