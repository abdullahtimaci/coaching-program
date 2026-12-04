import { SignIn } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { SectionMain } from "@/components/SectionMain";
import { Motif } from "@/components/ui";
import { CLERK_ENABLED } from "@/lib/auth-config";

export default function SignInPage() {
  const content = (
    <>
      <div className="auth-brand">
        <Image src="/brand/mark.png" alt="" width={56} height={48} />
        <div className="auth-word">timaci<span>.pro</span></div>
        <Motif />
      </div>
      {CLERK_ENABLED ? (
        <Suspense fallback={null}>
          <SignIn />
        </Suspense>
      ) : (
        <div className="soon">
          <h1 className="h-m">Sign-in is not set up yet.</h1>
          <p>The portal is running in demo mode. Add the Clerk keys to turn on sign-in.</p>
          <p><Link href="/method/today" className="lnk">Open the portal in demo mode</Link></p>
        </div>
      )}
    </>
  );
  // One <main> at a time across sections (see SectionMain).
  return <SectionMain section="auth" className="auth">{content}</SectionMain>;
}
