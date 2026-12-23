// RD1 nature of radiation and background. Shared logic: content/ial-physics/lib/nuclear5.ts.
import { defineTemplate } from "@/features/content/template";
import { rd1 } from "../../../lib/nuclear5";

export default defineTemplate({
  id: "iph5-radioactive-decay-nature-of-radiation",
  subject: "ial-physics",
  paper: 5,
  topic: "radioactive-decay",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RD1 nature of radiation and background",
  ...rd1
});
