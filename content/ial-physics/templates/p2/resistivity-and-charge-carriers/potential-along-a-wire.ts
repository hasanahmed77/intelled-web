// RC3: potential along a uniform wire. Shared logic: content/ial-physics/lib/resistivity.ts.
import { defineTemplate } from "@/features/content/template";
import { rc3 } from "../../../lib/resistivity";

export default defineTemplate({
  id: "iph2-resistivity-and-charge-carriers-potential-along-a-wire",
  subject: "ial-physics",
  paper: 2,
  topic: "resistivity-and-charge-carriers",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC3: potential along a uniform wire",
  ...rc3
});
