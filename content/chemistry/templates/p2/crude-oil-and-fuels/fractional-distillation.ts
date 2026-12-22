// CO1: fractional distillation and fractions (pattern catalogue: crude-oil-and-fuels.md). Shared logic: content/chemistry/lib/crude-oil-and-fuels.ts.
import { defineTemplate } from "@/features/content/template";
import { co1 } from "../../../lib/crude-oil-and-fuels";

export default defineTemplate({
  id: "ch2-crude-oil-and-fuels-fractional-distillation",
  subject: "chemistry",
  paper: 2,
  topic: "crude-oil-and-fuels",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO1: fractional distillation and fractions",
  ...co1
});
