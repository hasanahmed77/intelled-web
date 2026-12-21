// SE4: absolute magnitude (Physics only) (pattern catalogue: stellar-evolution.md). Shared logic: content/physics/lib/stellar-evolution.ts.
import { defineTemplate } from "@/features/content/template";
import { se4 } from "../../../lib/stellar-evolution";

export default defineTemplate({
  id: "ph2-stellar-evolution-absolute-magnitude",
  subject: "physics",
  paper: 2,
  topic: "stellar-evolution",
  specRefs: ["8D"],
  difficulties: ["medium"],
  status: "approved",
  modelledOn: "SE4: absolute magnitude (Physics only)",
  ...se4
});
