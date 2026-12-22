// RC1: resistivity (core practical 7). Shared logic: content/ial-physics/lib/resistivity.ts.
import { defineTemplate } from "@/features/content/template";
import { rc1 } from "../../../lib/resistivity";

export default defineTemplate({
  id: "iph2-resistivity-and-charge-carriers-resistivity",
  subject: "ial-physics",
  paper: 2,
  topic: "resistivity-and-charge-carriers",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC1: resistivity (core practical 7)",
  ...rc1
});
