import Link from "next/link";

/** Switches between logging in and signing up without losing the page to return to. */
export default function AuthTabs({ active, query }: { active: "login" | "register"; query: string }) {
  const tabs = [
    { id: "login", label: "Log In", href: `/login${query}` },
    { id: "register", label: "Create Account", href: `/register${query}` },
  ];
  return (
    <nav aria-label="Log in or create an account" className="grid grid-cols-2 border-b border-[#ddd0ba]">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          replace
          aria-current={tab.id === active ? "page" : undefined}
          className={`-mb-px border-b-2 py-3 text-center font-display text-xl transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold ${
            tab.id === active ? "border-gold-dark font-semibold text-espresso" : "border-transparent text-ink-soft hover:text-gold-dark"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
