// SM1: shape, bond angle and electron pairs, from no lone pairs to five or six pairs. Shared logic: content/ial-chemistry/lib/shapes.ts.
import { defineTemplate } from "@/features/content/template";
import { sm1 } from "../../../lib/shapes";

export default defineTemplate({
  id: "ich1-shapes-shape-and-angle",
  subject: "ial-chemistry",
  paper: 1,
  topic: "shapes-of-molecules",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SM1: shape, bond angle and electron pairs, from no lone pairs to five or six pairs",
  ...sm1
});
