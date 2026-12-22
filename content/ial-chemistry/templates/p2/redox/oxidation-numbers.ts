// RC1: oxidation numbers in ions and compounds, changes in an equation, the oxidising agent, average values, which reaction is not redox. Shared logic: content/ial-chemistry/lib/redox.ts.
import { defineTemplate } from "@/features/content/template";
import { rc1 } from "../../../lib/redox";

export default defineTemplate({
  id: "ich2-redox-oxidation-numbers",
  subject: "ial-chemistry",
  paper: 2,
  topic: "redox",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC1: oxidation numbers in ions and compounds, changes in an equation, the oxidising agent, average values, which reaction is not redox",
  ...rc1
});
