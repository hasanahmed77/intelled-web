// EC3: ΔcH of the alkanes: identify, estimate a missing value, explain the steady change. Shared logic: content/ial-chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { ec3 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ich2-enthalpy-combustion-trends",
  subject: "ial-chemistry",
  paper: 2,
  topic: "enthalpy-changes",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EC3: ΔcH of the alkanes: identify, estimate a missing value, explain the steady change",
  ...minusSigns(ec3)
});
