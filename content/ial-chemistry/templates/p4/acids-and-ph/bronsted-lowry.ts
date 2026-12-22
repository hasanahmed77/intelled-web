// AP1: conjugate acids and bases, a weak acid's equation in water with conjugate pairs, amphoteric ions. Shared logic: content/ial-chemistry/lib/acids.ts.
import { defineTemplate } from "@/features/content/template";
import { ap1 } from "../../../lib/acids";

export default defineTemplate({
  id: "ich4-acids-bronsted-lowry",
  subject: "ial-chemistry",
  paper: 4,
  topic: "acids-and-ph",
  specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP1: conjugate acids and bases, a weak acid's equation in water with conjugate pairs, amphoteric ions",
  ...ap1
});
