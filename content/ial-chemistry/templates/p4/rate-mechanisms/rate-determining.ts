// MA1: SN1 or SN2 by class with the rate equation, overall equation and roles from two steps, the rate-determining step, stereochemistry and a second step. Shared logic: content/ial-chemistry/lib/mechanisms.ts.
import { defineTemplate } from "@/features/content/template";
import { ma1 } from "../../../lib/mechanisms";

export default defineTemplate({
  id: "ich4-mech-rate-determining",
  subject: "ial-chemistry",
  paper: 4,
  topic: "rate-mechanisms",
  specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MA1: SN1 or SN2 by class with the rate equation, overall equation and roles from two steps, the rate-determining step, stereochemistry and a second step",
  ...ma1
});
