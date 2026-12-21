// CO1: red-shift (pattern catalogue: cosmology.md). Shared logic: content/physics/lib/cosmology.ts.
import { defineTemplate } from "@/features/content/template";
import { co1 } from "../../../lib/cosmology";

export default defineTemplate({
  id: "ph2-cosmology-red-shift",
  subject: "physics",
  paper: 2,
  topic: "cosmology",
  specRefs: ["8E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "CO1: red-shift",
  ...co1
});
