// ST2 distances: parallax and standard candles. Shared logic: content/ial-physics/lib/space5.ts.
import { defineTemplate } from "@/features/content/template";
import { st2 } from "../../../lib/space5";

export default defineTemplate({
  id: "iph5-stars-astronomical-distances",
  subject: "ial-physics",
  paper: 5,
  topic: "stars",
  specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ST2 distances: parallax and standard candles",
  ...st2
});
