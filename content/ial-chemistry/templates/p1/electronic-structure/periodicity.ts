// IE4: blocks, what orders the table, Period 3 melting temperatures by structure and bonding. Shared logic: content/ial-chemistry/lib/electronic.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { ie4 } from "../../../lib/electronic";

export default defineTemplate({
  id: "ich1-electronic-periodicity",
  subject: "ial-chemistry",
  paper: 1,
  topic: "electronic-structure",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IE4: blocks, what orders the table, Period 3 melting temperatures by structure and bonding",
  ...minusSigns(ie4)
});
