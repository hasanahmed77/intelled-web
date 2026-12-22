// TK1: steps of heterogeneous catalysis, catalytic converters and poisoning, V2O5 in the Contact process. Shared logic: content/ial-chemistry/lib/tmcat.ts.
import { defineTemplate } from "@/features/content/template";
import { tk1 } from "../../../lib/tmcat";

export default defineTemplate({
  id: "ich5-tmcat-heterogeneous",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-catalysis",
  specRefs: ["5E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TK1: steps of heterogeneous catalysis, catalytic converters and poisoning, V2O5 in the Contact process",
  ...tk1
});
