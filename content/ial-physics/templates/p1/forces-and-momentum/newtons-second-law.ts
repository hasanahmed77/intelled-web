// FM1: free-body diagrams, ΣF = ma, lifts and pulleys. Shared logic: content/ial-physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fm1 } from "../../../lib/forces";

export default defineTemplate({
  id: "iph1-forces-and-momentum-newtons-second-law",
  subject: "ial-physics",
  paper: 1,
  topic: "forces-and-momentum",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FM1: free-body diagrams, ΣF = ma, lifts and pulleys",
  ...fm1
});
