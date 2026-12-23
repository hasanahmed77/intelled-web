// GF3 orbits. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { gf3 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-gravitational-fields-orbits",
  subject: "ial-physics",
  paper: 5,
  topic: "gravitational-fields",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GF3 orbits",
  ...gf3
});
