// SP3: extension and length (pattern catalogue: springs.md). Shared logic: content/physics/lib/springs.ts.
import { defineTemplate } from "@/features/content/template";
import { sp3 } from "../../../lib/springs";

export default defineTemplate({
  id: "ph2-springs-extension-and-length",
  subject: "physics",
  paper: 2,
  topic: "springs",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP3: extension and length",
  ...sp3
});
