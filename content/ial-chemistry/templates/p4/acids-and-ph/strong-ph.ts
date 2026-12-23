// AP2: pH of strong acids and dilution, Group 1 and 2 hydroxides with Kw, mixtures with one reagent in excess, Kw at other temperatures. Shared logic: content/ial-chemistry/lib/acids.ts.
import { defineTemplate } from "@/features/content/template";
import { ap2 } from "../../../lib/acids";

export default defineTemplate({
  id: "ich4-acids-strong-ph",
  subject: "ial-chemistry",
  paper: 4,
  topic: "acids-and-ph",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP2: pH of strong acids and dilution, Group 1 and 2 hydroxides with Kw, mixtures with one reagent in excess, Kw at other temperatures",
  ...ap2
});
