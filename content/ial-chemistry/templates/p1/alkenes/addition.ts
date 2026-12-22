// AL2: hydrogenation, hydration, bromine and KMnO4, major and minor products with HBr, mechanism features. Shared logic: content/ial-chemistry/lib/alkenes.ts.
import { defineTemplate } from "@/features/content/template";
import { al2 } from "../../../lib/alkenes";

export default defineTemplate({
  id: "ich1-alkenes-addition",
  subject: "ial-chemistry",
  paper: 1,
  topic: "alkenes",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AL2: hydrogenation, hydration, bromine and KMnO4, major and minor products with HBr, mechanism features",
  ...al2
});
