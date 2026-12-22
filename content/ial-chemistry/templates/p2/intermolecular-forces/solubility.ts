// IF3: ion–dipole attraction, alcohols in water, insoluble halogenoalkanes, ethanol as a solvent. Shared logic: content/ial-chemistry/lib/intermolecular.ts.
import { defineTemplate } from "@/features/content/template";
import { if3 } from "../../../lib/intermolecular";

export default defineTemplate({
  id: "ich2-imf-solubility",
  subject: "ial-chemistry",
  paper: 2,
  topic: "intermolecular-forces",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IF3: ion–dipole attraction, alcohols in water, insoluble halogenoalkanes, ethanol as a solvent",
  ...if3
});
