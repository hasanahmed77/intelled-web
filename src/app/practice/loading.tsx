import { Bone, HeaderBones } from "@/shared/ui/skeleton";
import { ViewportSection } from "@/shared/ui/viewport-section";

/** Catalogue outline while it loads. */
export default function PracticeLoading() {
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <HeaderBones back={false} />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="card space-y-4 p-5">
            <Bone className="h-5 w-24" />
            <Bone className="h-4 w-full" />
          </div>
        ))}
      </div>
    </ViewportSection>
  );
}
