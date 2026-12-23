// IF2: boiling temperatures: branching, trends down a series, hydrogen-bonding anomalies. Shared logic: content/ial-chemistry/lib/intermolecular.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { if2 } from "../../../lib/intermolecular";

export default defineTemplate({
  id: "ich2-imf-boiling-temperatures",
  subject: "ial-chemistry",
  paper: 2,
  topic: "intermolecular-forces",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IF2: boiling temperatures: branching, trends down a series, hydrogen-bonding anomalies",
  ...minusSigns(if2)
});
