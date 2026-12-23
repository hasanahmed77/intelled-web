// CC2: LiAlH4 conditions and reduction products, HCN addition products, features of the nucleophilic addition mechanism, why C=C isn't reduced. Shared logic: content/ial-chemistry/lib/carbonyls.ts.
import { defineTemplate } from "@/features/content/template";
import { cc2 } from "../../../lib/carbonyls";

export default defineTemplate({
  id: "ich4-carbonyls-addition-reduction",
  subject: "ial-chemistry",
  paper: 4,
  topic: "carbonyls-and-carboxylic-acids",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CC2: LiAlH4 conditions and reduction products, HCN addition products, features of the nucleophilic addition mechanism, why C=C isn't reduced",
  ...cc2
});
