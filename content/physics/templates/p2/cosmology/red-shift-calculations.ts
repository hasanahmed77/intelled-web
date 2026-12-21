// CO2: Δλ/λ₀ = v/c (pattern catalogue: cosmology.md). Shared logic: content/physics/lib/cosmology.ts.
import { defineTemplate } from "@/features/content/template";
import { co2 } from "../../../lib/cosmology";

export default defineTemplate({
  id: "ph2-cosmology-red-shift-calculations",
  subject: "physics",
  paper: 2,
  topic: "cosmology",
  specRefs: ["8E"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "CO2: Δλ/λ₀ = v/c",
  ...co2
});
