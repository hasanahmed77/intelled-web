// AK1: pollutants and catalytic converters, cracking, reforming, carbon neutrality. Shared logic: content/ial-chemistry/lib/alkanes.ts.
import { defineTemplate } from "@/features/content/template";
import { ak1 } from "../../../lib/alkanes";

export default defineTemplate({
  id: "ich1-alkanes-fuels",
  subject: "ial-chemistry",
  paper: 1,
  topic: "alkanes",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AK1: pollutants and catalytic converters, cracking, reforming, carbon neutrality",
  ...ak1
});
