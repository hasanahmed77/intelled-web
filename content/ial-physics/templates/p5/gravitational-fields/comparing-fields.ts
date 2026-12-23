// GF4 comparing gravitational and electric fields. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { gf4 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-gravitational-fields-comparing-fields",
  subject: "ial-physics",
  paper: 5,
  topic: "gravitational-fields",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GF4 comparing gravitational and electric fields",
  ...gf4
});
