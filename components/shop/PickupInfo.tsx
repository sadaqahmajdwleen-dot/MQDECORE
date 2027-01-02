import { pickupDetails } from "@/lib/shop/pickup.mjs";

/** The confirmed pickup location, or an honest note that the team will share it. */
export default function PickupInfo({ className = "" }: { className?: string }) {
  const details = pickupDetails();
  if (details.length === 0) {
    return (
      <p className={className}>Our team will tell you where and when to collect your items. Please wait for that message before you come.</p>
    );
  }
  return (
    <address className={`not-italic ${className}`}>
      {details.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </address>
  );
}
