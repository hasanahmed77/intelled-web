// Diagram: reaction profiles and catalysts (backlog C-7; pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/diagrams-graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { reactionProfile } from "../../../lib/diagrams-graphs";

export default defineTemplate({
  id: "ch2-rates-of-reaction-reaction-profile",
  subject: "chemistry",
  paper: 2,
  topic: "rates-of-reaction",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Diagram: reaction profiles and catalysts",
  ...reactionProfile
});
