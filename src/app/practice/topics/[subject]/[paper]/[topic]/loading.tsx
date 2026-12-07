import { Bone, HeaderBones } from "@/shared/ui/skeleton";
import { ViewportSection } from "@/shared/ui/viewport-section";

/** Topic page outline (tabs, level card, next set) while it loads. */
export default function TopicLoading() {
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <HeaderBones />
      <Bone className="h-10 w-56 rounded-full" />
      <div className="card space-y-6 p-6">
        <Bone className="h-3 w-20" />
        <Bone className="h-8 w-40" />
        <Bone className="h-4 w-80 max-w-full" />
        <Bone className="h-8 w-full" />
      </div>
      <div className="card flex items-center justify-between p-6">
        <div className="space-y-2">
          <Bone className="h-3 w-16" />
          <Bone className="h-6 w-40" />
        </div>
        <Bone className="h-10 w-24 rounded-full" />
      </div>
    </ViewportSection>
  );
}
