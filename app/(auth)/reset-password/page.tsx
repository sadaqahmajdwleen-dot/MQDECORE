import type { Metadata } from "next";
import { Suspense } from "react";
import AuthHeading, { FormSkeleton } from "@/components/account/AuthHeading";
import { ResetPasswordForm } from "@/components/account/PasswordLinkForms";

export const metadata: Metadata = { title: "Reset Password", robots: { index: false }, referrer: "no-referrer" };

type Props = PageProps<"/reset-password">;

export default function Page({ searchParams }: Props) {
  return (
    <>
      <AuthHeading title="Choose a new password">You will then log in with it on all your devices.</AuthHeading>
      <Suspense fallback={<FormSkeleton fields={3} />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Content({ searchParams }: Pick<Props, "searchParams">) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}
