// SP1, SP2: elastic behaviour and Hooke's law graphs (described, not drawn) (pattern catalogue: springs.md). Shared logic: content/physics/lib/springs.ts.
import { defineTemplate } from "@/features/content/template";
import { sp1 } from "../../../lib/springs";

export default defineTemplate({
  id: "ph2-springs-elastic-behaviour",
  subject: "physics",
  paper: 2,
  topic: "springs",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP1, SP2: elastic behaviour and Hooke's law graphs (described, not drawn)",
  ...sp1
});
