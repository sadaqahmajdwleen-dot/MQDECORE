import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import { ProfileForm } from "@/components/account/SettingsForms";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Personal Information" };

export default function Page() {
  return (
    <AccountPage title="Personal Information" intro="We use these details to contact you about your orders.">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account/profile");
  return <ProfileForm profile={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone }} />;
}
