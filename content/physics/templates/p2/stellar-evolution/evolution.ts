// SE2: evolution of stars (pattern catalogue: stellar-evolution.md). Shared logic: content/physics/lib/stellar-evolution.ts.
import { defineTemplate } from "@/features/content/template";
import { se2 } from "../../../lib/stellar-evolution";

export default defineTemplate({
  id: "ph2-stellar-evolution-evolution",
  subject: "physics",
  paper: 2,
  topic: "stellar-evolution",
  specRefs: ["8C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SE2: evolution of stars",
  ...se2
});
