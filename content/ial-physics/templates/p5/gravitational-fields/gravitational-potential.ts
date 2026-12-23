// GF2 gravitational potential. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { gf2 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-gravitational-fields-gravitational-potential",
  subject: "ial-physics",
  paper: 5,
  topic: "gravitational-fields",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GF2 gravitational potential",
  ...gf2
});
