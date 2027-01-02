import Link from "next/link";
import { CheckIcon } from "@/components/ui/Icons";
import type { OrderEvent, OrderSummary } from "@/lib/server/orders";
import type { Fulfillment } from "@/lib/shop/fulfillment";
import { CANCELLED, getOrderKind, getParts, getStep, getTrackingUrl, KIND_LABELS, PART_LABELS, STEPS } from "@/lib/shop/order-status.mjs";
import { formatCents } from "@/lib/shop/pricing";
import { getTotal } from "@/lib/shop/totals.mjs";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const formatDate = (at: number) => dateFormat.format(at);

export function KindBadge({ order }: { order: OrderSummary }) {
  return (
    <span className="inline-flex items-center rounded-[4px] border border-gold px-2 py-0.5 text-[12px] leading-5 font-bold tracking-[0.05em] text-[#5f4519]">
      {KIND_LABELS[getOrderKind(order)]}
    </span>
  );
}

/** One badge per part of the order, because shipping and pickup progress separately. */
export const StatusBadges = ({ order }: { order: OrderSummary }) =>
  getParts(order).map(({ part, status }) => <StatusBadge key={part} part={part} status={status} />);

function StatusBadge({ part, status }: { part: Fulfillment; status: string }) {
  const tone =
    status === "cancelled" ? "bg-[#ece6da] text-ink-soft" : status === "delivered" || status === "picked_up" ? "bg-espresso text-gold-light" : "bg-[#f3e6cb] text-[#5f4519]";
  return <span className={`inline-flex items-center rounded-[4px] px-2.5 py-1 text-[13px] font-bold ${tone}`}>
      {PART_LABELS[part]}: {getStep(part, status).label}
    </span>;
}

export const orderTotal = (order: OrderSummary) =>
  order.itemCount === order.unpricedCount ? "Price on request" : `${formatCents(getTotal(order).cents)}${order.unpricedCount ? " + items on request" : ""}`;

export function OrderList({ orders }: { orders: OrderSummary[] }) {
  return (
    <ul className="divide-y divide-[#efe8da] rounded-lg bg-white ring-1 ring-[#e7dfd0]">
      {orders.map((order) => (
        <li key={order.id} className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5 transition-colors hover:bg-[#fdfaf4]">
          <div>
            <Link
              href={`/account/orders/${order.number}`}
              className="rounded-sm font-bold text-espresso tabular-nums after:absolute after:inset-0 hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {order.number}
            </Link>
            <p className="mt-0.5 text-[15px] text-ink-soft">
              {formatDate(order.createdAt)}, {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
            </p>
            <p className="mt-1.5">
              <KindBadge order={order} />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-[15px] text-ink tabular-nums">{orderTotal(order)}</span>
            <StatusBadges order={order} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The progress of each part of the order, one below the other. */
export function OrderProgress({ order, events }: { order: OrderSummary; events: OrderEvent[] }) {
  return (
    <div className="space-y-7">
      {getParts(order).map(({ part, status }) => (
        <section key={part} aria-label={`${PART_LABELS[part]} progress`}>
          <h3 className="mb-4 font-bold text-espresso">{PART_LABELS[part]}</h3>
          <Timeline order={order} part={part} status={status} events={events.filter((event) => event.part === part)} />
        </section>
      ))}
    </div>
  );
}

type TimelineProps = { order: OrderSummary; part: Fulfillment; status: string; events: OrderEvent[] };

/** Every step, with the date and note of the ones already reached. */
function Timeline({ order, part, status: currentStatus, events }: TimelineProps) {
  const lastEvent = (status: string) => events.findLast((event) => event.status === status);
  const cancelled = currentStatus === CANCELLED.status;
  const allSteps = STEPS[part];
  const current = allSteps.findIndex((step) => step.status === currentStatus);
  const trackingUrl = getTrackingUrl(order.carrier, order.trackingNumber);
  const steps = cancelled ? [...allSteps.filter((step) => lastEvent(step.status)), CANCELLED] : allSteps;

  return (
    <>
      <ol>
        {steps.map((step, index) => {
          const done = cancelled || index <= current;
          const isCurrent = step.status === currentStatus;
          const event = done ? lastEvent(step.status) : undefined;
          return (
            <li key={step.status} aria-current={isCurrent ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
              {index < steps.length - 1 && (
                <span aria-hidden="true" className={`absolute top-7 bottom-0 left-[13px] w-0.5 ${cancelled || index < current ? "bg-gold" : "bg-[#e2d9c8]"}`} />
              )}
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
                  done ? "bg-gold text-on-gold" : "border-2 border-[#d9cfbd] bg-white"
                }`}
              >
                {done && <CheckIcon className="size-4" strokeWidth={2.4} />}
              </span>
              <div className={done ? "text-ink" : "text-ink-soft"}>
                <p className={`leading-7 ${isCurrent ? "font-bold text-espresso" : ""}`}>
                  {step.label}
                  <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                  {event && <span className="font-normal text-ink-soft"> on {formatDate(event.at)}</span>}
                </p>
                {isCurrent && <p className="text-[15px] leading-6">{step.text}</p>}
                {event?.note && <p className="text-[15px] leading-6">{event.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {part === "shipping" && order.trackingNumber && (
        <p className="mt-5 border-t border-[#efe8da] pt-4 text-[15px] text-ink">
          Tracking number: <strong className="tabular-nums">{order.trackingNumber}</strong>
          {order.carrier && ` (${order.carrier})`}
          {trackingUrl && (
            <a
              href={trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block w-fit rounded-sm font-bold text-gold-dark underline underline-offset-4 hover:text-espresso focus-visible:outline-2 focus-visible:outline-gold"
            >
              Track with {order.carrier}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </p>
      )}
    </>
  );
}
