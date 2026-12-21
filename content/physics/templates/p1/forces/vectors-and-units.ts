// FO1: vectors, scalars and units (pattern catalogue: forces.md). Shared logic: content/physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fo1 } from "../../../lib/forces";

export default defineTemplate({
  id: "ph1-forces-vectors-and-units",
  subject: "physics",
  paper: 1,
  topic: "forces",
  specRefs: ["1D"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "FO1: vectors, scalars and units",
  ...fo1
});
