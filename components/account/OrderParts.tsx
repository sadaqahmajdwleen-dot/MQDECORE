import Link from "next/link";
import { CheckIcon } from "@/components/ui/Icons";
import type { OrderEvent, OrderSummary } from "@/lib/server/orders";
import { CANCELLED, getOrderStep, ORDER_STEPS } from "@/lib/shop/order-status.mjs";
import { formatCents } from "@/lib/shop/pricing";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const formatDate = (at: number) => dateFormat.format(at);

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "cancelled" ? "bg-[#ece6da] text-ink-soft" : status === "delivered" ? "bg-espresso text-gold-light" : "bg-[#f3e6cb] text-[#5f4519]";
  return <span className={`inline-flex items-center rounded-[4px] px-2.5 py-1 text-[13px] font-bold ${tone}`}>{getOrderStep(status).label}</span>;
}

export const orderTotal = ({ subtotalCents, itemCount, unpricedCount }: OrderSummary) =>
  itemCount === unpricedCount ? "Price on request" : `${formatCents(subtotalCents)}${unpricedCount ? " + items on request" : ""}`;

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
          </div>
          <div className="flex items-center gap-5">
            <span className="text-[15px] text-ink tabular-nums">{orderTotal(order)}</span>
            <StatusBadge status={order.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Every step of the order, with the date and note of the ones already reached. */
export function OrderTimeline({ order, events }: { order: OrderSummary; events: OrderEvent[] }) {
  const lastEvent = (status: string) => events.findLast((event) => event.status === status);
  const cancelled = order.status === CANCELLED.status;
  const current = ORDER_STEPS.findIndex((step) => step.status === order.status);
  const steps = cancelled ? [...ORDER_STEPS.filter((step) => lastEvent(step.status)), CANCELLED] : ORDER_STEPS;

  return (
    <>
      <ol>
        {steps.map((step, index) => {
          const done = cancelled || index <= current;
          const isCurrent = step.status === order.status;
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
      {order.trackingNumber && (
        <p className="mt-5 border-t border-[#efe8da] pt-4 text-[15px] text-ink">
          Tracking number: <strong className="tabular-nums">{order.trackingNumber}</strong>
          {order.carrier && ` (${order.carrier})`}
        </p>
      )}
    </>
  );
}
