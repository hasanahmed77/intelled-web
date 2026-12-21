// SE3: the Hertzsprung–Russell diagram (Physics only) (pattern catalogue: stellar-evolution.md). Shared logic: content/physics/lib/stellar-evolution.ts.
import { defineTemplate } from "@/features/content/template";
import { se3 } from "../../../lib/stellar-evolution";

export default defineTemplate({
  id: "ph2-stellar-evolution-hr-diagram",
  subject: "physics",
  paper: 2,
  topic: "stellar-evolution",
  specRefs: ["8D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "SE3: the Hertzsprung–Russell diagram (Physics only)",
  ...se3
});
