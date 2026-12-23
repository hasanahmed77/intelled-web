// LE1: name a Born-Haber step, lattice energy from data, a missing step with multiples. Shared logic: content/ial-chemistry/lib/lattice.ts.
import { defineTemplate } from "@/features/content/template";
import { le1 } from "../../../lib/lattice";

export default defineTemplate({
  id: "ich4-lattice-born-haber",
  subject: "ial-chemistry",
  paper: 4,
  topic: "lattice-energy",
  specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LE1: name a Born-Haber step, lattice energy from data, a missing step with multiples",
  ...le1
});
