import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import { LoginDetailsForm, SettingsAction } from "@/components/account/SettingsForms";
import { isEmailConfigured } from "@/lib/server/email";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Account Settings" };

export default function Page() {
  return (
    <AccountPage title="Account Settings" intro="How you log in, and where.">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account/settings");
  return (
    <div className="space-y-10">
      <section aria-labelledby="login-title">
        <h2 id="login-title" className="mb-4 font-display text-2xl font-semibold text-espresso">
          Login details
        </h2>
        <LoginDetailsForm email={user.email} username={user.username ?? ""} />
      </section>

      {/* Only offered when emails can actually be sent. */}
      {!user.emailVerified && isEmailConfigured() && (
        <section aria-labelledby="verify-title" className="max-w-[560px]">
          <h2 id="verify-title" className="font-display text-2xl font-semibold text-espresso">
            Confirm your email
          </h2>
          <p className="mt-2 text-base leading-7 text-ink">{user.email} is not confirmed yet.</p>
          <SettingsAction kind="verify" />
        </section>
      )}

      <section aria-labelledby="devices-title" className="max-w-[560px]">
        <h2 id="devices-title" className="font-display text-2xl font-semibold text-espresso">
          Other devices
        </h2>
        <p className="mt-2 text-base leading-7 text-ink">Lost a phone, or used a shared computer? Log out everywhere except here.</p>
        <SettingsAction kind="devices" />
      </section>
    </div>
  );
}
