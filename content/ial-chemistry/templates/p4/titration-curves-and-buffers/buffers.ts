// TC2: which mixture is a buffer, pH of a buffer, mass of salt for a target pH, partly neutralised acid, how a buffer works. Shared logic: content/ial-chemistry/lib/buffers.ts.
import { defineTemplate } from "@/features/content/template";
import { tc2 } from "../../../lib/buffers";

export default defineTemplate({
  id: "ich4-buffers-buffers",
  subject: "ial-chemistry",
  paper: 4,
  topic: "titration-curves-and-buffers",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TC2: which mixture is a buffer, pH of a buffer, mass of salt for a target pH, partly neutralised acid, how a buffer works",
  ...tc2
});
