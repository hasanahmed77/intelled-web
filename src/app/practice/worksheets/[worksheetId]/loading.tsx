import { Bone, HeaderBones } from "@/shared/ui/skeleton";
import { ViewportSection } from "@/shared/ui/viewport-section";

/** Worksheet outline (question cards with answer boxes) while it loads. */
export default function WorksheetLoading() {
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <HeaderBones />
      <Bone className="h-4 w-96 max-w-full" />
      {[0, 1].map((i) => (
        <div key={i} className="card space-y-5 p-5">
          <Bone className="h-6 w-32" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-3/4" />
          <Bone className="h-12 w-full rounded-xl" />
        </div>
      ))}
    </ViewportSection>
  );
}
