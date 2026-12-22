// EF4: water of crystallisation, and C=C bonds from the halogen that adds (iodine number). Shared logic: content/ial-chemistry/lib/empirical.ts.
import { defineTemplate } from "@/features/content/template";
import { ef4 } from "../../../lib/empirical";

export default defineTemplate({
  id: "ich1-empirical-crystallisation",
  subject: "ial-chemistry",
  paper: 1,
  topic: "empirical-formulae-and-yield",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EF4: water of crystallisation, and C=C bonds from the halogen that adds (iodine number)",
  ...ef4
});
