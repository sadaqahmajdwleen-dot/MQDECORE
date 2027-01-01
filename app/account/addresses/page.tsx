import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import AddressBook from "@/components/account/AddressBook";
import { listAddresses } from "@/lib/server/addresses";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Saved Addresses" };

export default function Page() {
  return (
    <AccountPage title="Saved Addresses" intro="Your default address is selected first at checkout.">
      <Content />
    </AccountPage>
  );
}

async function Content() {
  const user = await requireUser("/account/addresses");
  return <AddressBook addresses={await listAddresses(user.id)} contact={{ fullName: `${user.firstName} ${user.lastName}`, phone: user.phone }} />;
}
