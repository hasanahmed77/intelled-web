// IF1: which molecules hydrogen bond, have permanent dipoles or the strongest London forces; forces overcome on melting. Shared logic: content/ial-chemistry/lib/intermolecular.ts.
import { defineTemplate } from "@/features/content/template";
import { if1 } from "../../../lib/intermolecular";

export default defineTemplate({
  id: "ich2-imf-identify-forces",
  subject: "ial-chemistry",
  paper: 2,
  topic: "intermolecular-forces",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IF1: which molecules hydrogen bond, have permanent dipoles or the strongest London forces; forces overcome on melting",
  ...if1
});
