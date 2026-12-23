// EC2: Q = mcΔT, ΔcH from a spirit burner, ΔH of neutralisation or displacement in a cup. Shared logic: content/ial-chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { ec2 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ich2-enthalpy-calorimetry",
  subject: "ial-chemistry",
  paper: 2,
  topic: "enthalpy-changes",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EC2: Q = mcΔT, ΔcH from a spirit burner, ΔH of neutralisation or displacement in a cup",
  ...minusSigns(ec2)
});
