// AL2: carboxylic acids (C) (pattern catalogue: alcohols-acids-and-esters.md). Shared logic: content/chemistry/lib/alcohols-acids-and-esters.ts.
import { defineTemplate } from "@/features/content/template";
import { al2 } from "../../../lib/alcohols-acids-and-esters";

export default defineTemplate({
  id: "ch2-alcohols-acids-and-esters-carboxylic-acids",
  subject: "chemistry",
  paper: 2,
  topic: "alcohols-acids-and-esters",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AL2: carboxylic acids (C)",
  ...al2
});
