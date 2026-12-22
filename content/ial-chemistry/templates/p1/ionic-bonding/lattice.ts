// IB1: ionic bonding, conductivity of solid and molten compounds, brittleness. Shared logic: content/ial-chemistry/lib/ionic.ts.
import { defineTemplate } from "@/features/content/template";
import { ib1 } from "../../../lib/ionic";

export default defineTemplate({
  id: "ich1-ionic-lattice",
  subject: "ial-chemistry",
  paper: 1,
  topic: "ionic-bonding",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IB1: ionic bonding, conductivity of solid and molten compounds, brittleness",
  ...ib1
});
