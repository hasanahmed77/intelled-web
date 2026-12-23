// CO1 Doppler shift and redshift. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { co1 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-cosmology-redshift",
  subject: "ial-physics",
  paper: 5,
  topic: "cosmology",
  specRefs: ["5I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CO1 Doppler shift and redshift",
  ...co1
});
