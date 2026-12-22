// FE1: balanced full equations, with state symbols, incomplete combustion, a metal's charge from mole data. Shared logic: content/ial-chemistry/lib/equations.ts.
import { defineTemplate } from "@/features/content/template";
import { fe1 } from "../../../lib/equations";

export default defineTemplate({
  id: "ich1-equations-full-equations",
  subject: "ial-chemistry",
  paper: 1,
  topic: "formulae-and-equations",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FE1: balanced full equations, with state symbols, incomplete combustion, a metal's charge from mole data",
  ...fe1
});
