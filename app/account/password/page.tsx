import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import { ChangePasswordForm } from "@/components/account/SettingsForms";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Change Password" };

export default function Page() {
  return (
    <AccountPage title="Change Password" intro="Other devices are logged out when you change it.">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account/password");
  return <ChangePasswordForm username={user.email} />;
}
