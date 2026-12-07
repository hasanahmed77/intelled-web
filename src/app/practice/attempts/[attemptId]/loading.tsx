import { Bone, HeaderBones } from "@/shared/ui/skeleton";
import { ViewportSection } from "@/shared/ui/viewport-section";

/** Results outline (score card, then questions) while marking results load. */
export default function AttemptLoading() {
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <HeaderBones />
      <div className="card flex items-center justify-between p-5">
        <div className="space-y-2">
          <Bone className="h-10 w-28" />
          <Bone className="h-4 w-48" />
        </div>
        <Bone className="h-10 w-40 rounded-full" />
      </div>
      <div className="card space-y-4 p-5">
        <Bone className="h-6 w-32" />
        <Bone className="h-4 w-full" />
        <Bone className="h-16 w-full rounded-xl" />
      </div>
    </ViewportSection>
  );
}
