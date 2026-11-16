"use client";

import { usePathname } from "next/navigation";
import type { NavLink } from "@/lib/site-data";
import NavLinkList from "./NavLinkList";

/**
 * Client Component only because it reads the current URL (usePathname)
 * to underline the active link. The rest of the Navbar stays on the server.
 */
export default function DesktopNav({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return <NavLinkList links={links} pathname={pathname} />;
}
