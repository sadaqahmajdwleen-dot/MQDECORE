import type { Metadata } from "next";
import { Suspense } from "react";
import AuthHeading, { FormSkeleton } from "@/components/account/AuthHeading";
import { ConfirmEmailForm } from "@/components/account/PasswordLinkForms";

export const metadata: Metadata = { title: "Confirm Email", robots: { index: false }, referrer: "no-referrer" };

type Props = PageProps<"/verify-email">;

export default function Page({ searchParams }: Props) {
  return (
    <>
      <AuthHeading title="Confirm your email">One click and your email address is confirmed.</AuthHeading>
      <Suspense fallback={<FormSkeleton fields={1} />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Content({ searchParams }: Pick<Props, "searchParams">) {
  const { token } = await searchParams;
  return <ConfirmEmailForm token={typeof token === "string" ? token : ""} />;
}
