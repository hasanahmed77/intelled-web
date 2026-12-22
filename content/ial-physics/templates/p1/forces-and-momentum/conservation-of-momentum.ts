// FM3: momentum and its conservation. Shared logic: content/ial-physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fm3 } from "../../../lib/forces";

export default defineTemplate({
  id: "iph1-forces-and-momentum-conservation-of-momentum",
  subject: "ial-physics",
  paper: 1,
  topic: "forces-and-momentum",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FM3: momentum and its conservation",
  ...fm3
});
