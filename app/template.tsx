/**
 * Page transition: templates remount on every navigation, which replays the
 * CSS `page-enter` fade. Server Component — no JavaScript needed.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter flex flex-1 flex-col">{children}</div>;
}
