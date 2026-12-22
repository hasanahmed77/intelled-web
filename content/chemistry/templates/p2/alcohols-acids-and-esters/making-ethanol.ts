// AL1: alcohols (C) (pattern catalogue: alcohols-acids-and-esters.md). Shared logic: content/chemistry/lib/alcohols-acids-and-esters.ts.
import { defineTemplate } from "@/features/content/template";
import { al1 } from "../../../lib/alcohols-acids-and-esters";

export default defineTemplate({
  id: "ch2-alcohols-acids-and-esters-making-ethanol",
  subject: "chemistry",
  paper: 2,
  topic: "alcohols-acids-and-esters",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AL1: alcohols (C)",
  ...al1
});
