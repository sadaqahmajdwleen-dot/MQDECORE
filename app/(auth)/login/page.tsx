import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AuthHeading, { FormSkeleton } from "@/components/account/AuthHeading";
import AuthTabs from "@/components/account/AuthTabs";
import { FormMessage } from "@/components/account/fields";
import LoginForm from "@/components/account/LoginForm";
import { loginNotices, safeNext } from "@/lib/auth-routes";
import { getUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Log In", robots: { index: false } };

type Props = PageProps<"/login">;

export default function Page({ searchParams }: Props) {
  return (
    <Suspense fallback={<FormSkeleton fields={3} />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<Props, "searchParams">) {
  const { next: requested, reason } = await searchParams;
  const next = safeNext(requested);
  // If accounts are unavailable, the form itself explains it.
  if (await getUser().catch(() => null)) redirect(next);

  const notice = typeof reason === "string" && Object.hasOwn(loginNotices, reason) ? loginNotices[reason] : null;
  const query = new URLSearchParams({
    ...(typeof requested === "string" ? { next } : {}),
    ...(notice && reason !== "reset" ? { reason: String(reason) } : {}),
  }).toString();

  return (
    <div className="page-enter">
      <AuthTabs active="login" query={query && `?${query}`} />
      <AuthHeading title="Welcome back">Log in to see your orders, favorites and saved addresses.</AuthHeading>
      {notice && (
        <div className="mb-5">
          <FormMessage tone="notice">{notice}</FormMessage>
        </div>
      )}
      <LoginForm next={next} />
    </div>
  );
}
