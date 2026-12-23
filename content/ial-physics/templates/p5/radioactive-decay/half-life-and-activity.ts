// RD3 half-life and activity. Shared logic: content/ial-physics/lib/nuclear5.ts.
import { defineTemplate } from "@/features/content/template";
import { rd3 } from "../../../lib/nuclear5";

export default defineTemplate({
  id: "iph5-radioactive-decay-half-life-and-activity",
  subject: "ial-physics",
  paper: 5,
  topic: "radioactive-decay",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RD3 half-life and activity",
  ...rd3
});
