// GS2: halides with concentrated sulfuric acid: observations, products and sulfur oxidation numbers, reducing power. Shared logic: content/ial-chemistry/lib/group7.ts.
import { defineTemplate } from "@/features/content/template";
import { gs2 } from "../../../lib/group7";

export default defineTemplate({
  id: "ich2-group7-sulfuric-acid",
  subject: "ial-chemistry",
  paper: 2,
  topic: "group-7",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GS2: halides with concentrated sulfuric acid: observations, products and sulfur oxidation numbers, reducing power",
  ...gs2
});
