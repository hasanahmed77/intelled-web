// SE1: star colour and temperature (pattern catalogue: stellar-evolution.md). Shared logic: content/physics/lib/stellar-evolution.ts.
import { defineTemplate } from "@/features/content/template";
import { se1 } from "../../../lib/stellar-evolution";

export default defineTemplate({
  id: "ph1-stellar-evolution-colour-and-temperature",
  subject: "physics",
  paper: 1,
  topic: "stellar-evolution",
  specRefs: ["8C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SE1: star colour and temperature",
  ...se1
});
