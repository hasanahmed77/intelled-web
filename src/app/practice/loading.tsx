import { Bone, HeaderBones } from "@/shared/ui/skeleton";
import { ViewportSection } from "@/shared/ui/viewport-section";

/** Catalogue outline while it loads: subject tabs, search, then a list of topics. */
export default function PracticeLoading() {
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <HeaderBones back={false} />
      <div className="flex gap-2">
        {[0, 1].map((i) => (
          <Bone key={i} className="h-14 w-56 rounded-2xl" />
        ))}
      </div>
      <Bone className="h-10 w-full" />
      <div className="card space-y-4 p-5">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-6 w-full" />
        ))}
      </div>
    </ViewportSection>
  );
}
