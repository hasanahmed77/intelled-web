import { Suspense } from "react";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { ViewportSection } from "@/shared/ui/viewport-section";

export default function SignInPage() {
  return (
    <ViewportSection center>
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <SignInForm />
      </Suspense>
    </ViewportSection>
  );
}
