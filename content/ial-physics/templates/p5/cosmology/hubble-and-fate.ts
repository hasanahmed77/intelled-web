// CO2 Hubble's law, age and fate of the universe. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { co2 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-cosmology-hubble-and-fate",
  subject: "ial-physics",
  paper: 5,
  topic: "cosmology",
  specRefs: ["5I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO2 Hubble's law, age and fate of the universe",
  ...co2
});
