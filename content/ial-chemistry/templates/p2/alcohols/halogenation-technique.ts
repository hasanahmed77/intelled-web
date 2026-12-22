// AC2: reflux apparatus and safety, reagents for chloro-, bromo- and iodoalkanes with equations, purifying a liquid product. Shared logic: content/ial-chemistry/lib/alcohols.ts.
import { defineTemplate } from "@/features/content/template";
import { ac2 } from "../../../lib/alcohols";

export default defineTemplate({
  id: "ich2-alcohols-halogenation-technique",
  subject: "ial-chemistry",
  paper: 2,
  topic: "alcohols",
  specRefs: ["2K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AC2: reflux apparatus and safety, reagents for chloro-, bromo- and iodoalkanes with equations, purifying a liquid product",
  ...ac2
});
