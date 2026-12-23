// RC2: drift velocity, I = nqvA. Shared logic: content/ial-physics/lib/resistivity.ts.
import { defineTemplate } from "@/features/content/template";
import { rc2 } from "../../../lib/resistivity";

export default defineTemplate({
  id: "iph2-resistivity-and-charge-carriers-drift-velocity",
  subject: "ial-physics",
  paper: 2,
  topic: "resistivity-and-charge-carriers",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC2: drift velocity, I = nqvA",
  ...rc2
});
