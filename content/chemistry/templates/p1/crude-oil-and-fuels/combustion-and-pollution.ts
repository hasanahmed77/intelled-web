// CO2: combustion and pollution (pattern catalogue: crude-oil-and-fuels.md). Shared logic: content/chemistry/lib/crude-oil-and-fuels.ts.
import { defineTemplate } from "@/features/content/template";
import { co2 } from "../../../lib/crude-oil-and-fuels";

export default defineTemplate({
  id: "ch1-crude-oil-and-fuels-combustion-and-pollution",
  subject: "chemistry",
  paper: 1,
  topic: "crude-oil-and-fuels",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO2: combustion and pollution",
  ...co2
});
