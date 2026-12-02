import { Suspense } from "react";
import { SignUpForm } from "@/features/auth/components/sign-up-form";
import { ViewportSection } from "@/shared/ui/viewport-section";

export default function SignUpPage() {
  return (
    <ViewportSection center>
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <SignUpForm />
      </Suspense>
    </ViewportSection>
  );
}
