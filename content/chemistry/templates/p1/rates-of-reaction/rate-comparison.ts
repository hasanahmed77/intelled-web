// Graph: comparing rate curves (backlog C-7; pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/diagrams-graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { rateComparison } from "../../../lib/diagrams-graphs";

export default defineTemplate({
  id: "ch1-rates-of-reaction-rate-comparison",
  subject: "chemistry",
  paper: 1,
  topic: "rates-of-reaction",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Graph: comparing rate curves",
  ...rateComparison
});
