// GL3 oscilloscope readings. Shared logic: content/ial-physics/lib/practical2.ts.
import { defineTemplate } from "@/features/content/template";
import { gl3 } from "../../../lib/practical2";

export default defineTemplate({
  id: "iph6-graphs-and-results-ii-oscilloscope-readings",
  subject: "ial-physics",
  paper: 6,
  topic: "graphs-and-results-ii",
  specRefs: ["6D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GL3 oscilloscope readings",
  ...gl3
});
