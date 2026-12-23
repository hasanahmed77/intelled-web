// TE1: benefits and drawbacks of software and spreadsheets. Shared logic: content/accounting/lib/technology.ts.
import { defineTemplate } from "@/features/content/template";
import { te1 } from "../../../lib/technology";

export default defineTemplate({
  id: "ac1-technology-in-accounting-software-and-spreadsheets",
  subject: "accounting",
  paper: 1,
  topic: "technology-in-accounting",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE1: benefits and drawbacks of software and spreadsheets",
  ...te1
});
