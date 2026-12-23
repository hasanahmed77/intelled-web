// Graph: volume of gas against time (backlog C-7; pattern catalogue: rates-of-reaction.md). Shared logic: content/chemistry/lib/diagrams-graphs.ts.
import { defineTemplate } from "@/features/content/template";
import { rateGraph } from "../../../lib/diagrams-graphs";

export default defineTemplate({
  id: "ch2-rates-of-reaction-rate-curve",
  subject: "chemistry",
  paper: 2,
  topic: "rates-of-reaction",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  release: 2,
  modelledOn: "Graph: volume of gas against time",
  ...rateGraph
});
