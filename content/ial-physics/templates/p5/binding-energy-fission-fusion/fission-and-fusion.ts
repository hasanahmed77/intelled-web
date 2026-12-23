// BE2 fission and fusion. Shared logic: content/ial-physics/lib/nuclear5.ts.
import { defineTemplate } from "@/features/content/template";
import { be2 } from "../../../lib/nuclear5";

export default defineTemplate({
  id: "iph5-binding-energy-fission-fusion-fission-and-fusion",
  subject: "ial-physics",
  paper: 5,
  topic: "binding-energy-fission-fusion",
  specRefs: ["5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BE2 fission and fusion",
  ...be2
});
