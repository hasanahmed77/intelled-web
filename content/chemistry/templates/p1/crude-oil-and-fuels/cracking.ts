// CO3: cracking (pattern catalogue: crude-oil-and-fuels.md). Shared logic: content/chemistry/lib/crude-oil-and-fuels.ts.
import { defineTemplate } from "@/features/content/template";
import { co3 } from "../../../lib/crude-oil-and-fuels";

export default defineTemplate({
  id: "ch1-crude-oil-and-fuels-cracking",
  subject: "chemistry",
  paper: 1,
  topic: "crude-oil-and-fuels",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO3: cracking",
  ...co3
});
