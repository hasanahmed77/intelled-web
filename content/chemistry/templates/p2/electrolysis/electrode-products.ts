// EL1: electrolysis products (C) (pattern catalogue: electrolysis.md). Shared logic: content/chemistry/lib/electrolysis.ts.
import { defineTemplate } from "@/features/content/template";
import { el1 } from "../../../lib/electrolysis";

export default defineTemplate({
  id: "ch2-electrolysis-electrode-products",
  subject: "chemistry",
  paper: 2,
  topic: "electrolysis",
  specRefs: ["1N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EL1: electrolysis products (C)",
  ...el1
});
