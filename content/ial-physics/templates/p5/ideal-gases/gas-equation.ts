// IG1 pV = NkT and the gas laws. Shared logic: content/ial-physics/lib/thermal5.ts.
import { defineTemplate } from "@/features/content/template";
import { ig1 } from "../../../lib/thermal5";

export default defineTemplate({
  id: "iph5-ideal-gases-gas-equation",
  subject: "ial-physics",
  paper: 5,
  topic: "ideal-gases",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IG1 pV = NkT and the gas laws",
  ...ig1
});
