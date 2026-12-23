// GF1 Newton's law of gravitation and g. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { gf1 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-gravitational-fields-gravitation-and-g",
  subject: "ial-physics",
  paper: 5,
  topic: "gravitational-fields",
  specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GF1 Newton's law of gravitation and g",
  ...gf1
});
