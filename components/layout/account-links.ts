import {
  BoxIcon,
  CartIcon,
  DeliveryIcon,
  HeartIcon,
  LockIcon,
  MapPinIcon,
  SettingsIcon,
  SmileIcon,
  UserIcon,
} from "@/components/ui/Icons";

/** Account pages, used by the account sidebar. */
export const accountLinks = [
  { label: "My Profile", href: "/account", icon: SmileIcon },
  { label: "Personal Information", href: "/account/profile", icon: UserIcon },
  { label: "My Orders", href: "/account/orders", icon: BoxIcon },
  { label: "Order Tracking", href: "/account/tracking", icon: DeliveryIcon },
  { label: "My Favorites", href: "/favorites", icon: HeartIcon },
  { label: "Shopping Cart", href: "/cart", icon: CartIcon },
  { label: "Saved Addresses", href: "/account/addresses", icon: MapPinIcon },
  { label: "Account Settings", href: "/account/settings", icon: SettingsIcon },
  { label: "Change Password", href: "/account/password", icon: LockIcon },
];

/** Shorter menu for the header and the mobile navigation. */
export const customerMenu = [
  { label: "My Account", href: "/account", icon: UserIcon },
  { label: "My Orders", href: "/account/orders", icon: BoxIcon },
  { label: "My Favorites", href: "/favorites", icon: HeartIcon },
  { label: "Shopping Cart", href: "/cart", icon: CartIcon },
];
export const guestMenu = [
  { label: "Login", href: "/login", icon: UserIcon },
  { label: "Create Account", href: "/register", icon: SmileIcon },
];
