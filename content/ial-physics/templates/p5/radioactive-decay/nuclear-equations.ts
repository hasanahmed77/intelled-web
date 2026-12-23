// RD2 nuclear equations. Shared logic: content/ial-physics/lib/nuclear5.ts.
import { defineTemplate } from "@/features/content/template";
import { rd2 } from "../../../lib/nuclear5";

export default defineTemplate({
  id: "iph5-radioactive-decay-nuclear-equations",
  subject: "ial-physics",
  paper: 5,
  topic: "radioactive-decay",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RD2 nuclear equations",
  ...rd2
});
