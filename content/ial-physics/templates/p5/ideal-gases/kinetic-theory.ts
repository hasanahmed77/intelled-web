// IG2 kinetic theory. Shared logic: content/ial-physics/lib/thermal5.ts.
import { defineTemplate } from "@/features/content/template";
import { ig2 } from "../../../lib/thermal5";

export default defineTemplate({
  id: "iph5-ideal-gases-kinetic-theory",
  subject: "ial-physics",
  paper: 5,
  topic: "ideal-gases",
  specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IG2 kinetic theory",
  ...ig2
});
