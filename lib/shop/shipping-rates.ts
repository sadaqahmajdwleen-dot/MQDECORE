/**
 * Shipping price calculation. Pure functions: the rates and package sizes come
 * from the database (lib/server/shipping.ts) and are entered by the MQ team
 * with `npm run orders -- rate-add` and `size`.
 */
export type ShippingService = "standard" | "expedited";

export type ShippingRate = {
  id: string;
  service: ShippingService;
  carrier: string;
  /** "AK,HI", or "" for all 50 states. */
  states: string;
  /** "902" or "90210", or "" for every ZIP code. */
  zipPrefix: string;
  baseCents: number;
  perItemCents: number;
  perLbCents: number;
  /** Order limits. The rate is not offered above them. */
  maxWeightLb: number | null;
  maxLengthIn: number | null;
  /** Carriers bill large, light boxes by size: inches³ ÷ divisor = pounds. */
  dimDivisor: number | null;
};

export type Parcel = {
  quantity: number;
  /** `null` until the team has entered the packed weight and size. */
  weightLb: number | null;
  lengthIn: number | null;
  widthIn: number | null;
  heightIn: number | null;
};

export type Destination = { region: string; postalCode: string };
export type ShippingOption = { id: string; service: ShippingService; label: string; carrier: string; cents: number };

const LABELS: Record<ShippingService, string> = { standard: "Standard Shipping", expedited: "Expedited Shipping" };

/** ZIP rates win over state rates, which win over nationwide rates. -1 = the rate does not cover the address. */
function specificity(rate: ShippingRate, { region, postalCode }: Destination) {
  if (rate.states && !rate.states.split(",").includes(region)) return -1;
  if (rate.zipPrefix && !postalCode.startsWith(rate.zipPrefix)) return -1;
  return rate.zipPrefix ? 1 + rate.zipPrefix.length : rate.states ? 1 : 0;
}

/** `null` when the rate cannot be used: over a limit, or a needed weight or size is unknown. */
function getPrice(rate: ShippingRate, parcels: Parcel[]): number | null {
  const needsWeight = rate.perLbCents > 0 || rate.maxWeightLb !== null;
  let pounds = 0;
  let pieces = 0;
  for (const { quantity, weightLb, lengthIn, widthIn, heightIn } of parcels) {
    const sizes = lengthIn !== null && widthIn !== null && heightIn !== null ? [lengthIn, widthIn, heightIn] : null;
    if (needsWeight && weightLb === null) return null;
    if ((rate.maxLengthIn !== null || rate.dimDivisor !== null) && !sizes) return null;
    if (sizes && rate.maxLengthIn !== null && Math.max(...sizes) > rate.maxLengthIn) return null;
    const bySize = sizes && rate.dimDivisor ? (sizes[0] * sizes[1] * sizes[2]) / rate.dimDivisor : 0;
    pounds += Math.max(weightLb ?? 0, bySize) * quantity;
    pieces += quantity;
  }
  if (rate.maxWeightLb !== null && pounds > rate.maxWeightLb) return null;
  return Math.round(rate.baseCents + rate.perItemCents * pieces + rate.perLbCents * pounds);
}

/**
 * The price of each service for this address, cheapest first. Only the most
 * specific rates for the address are considered, so an order that is too heavy
 * for the Alaska rate never falls back to a cheaper nationwide one.
 */
export function getShippingOptions(rates: ShippingRate[], parcels: Parcel[], to: Destination): ShippingOption[] {
  if (parcels.length === 0) return [];
  return (["standard", "expedited"] as const)
    .flatMap((service) => {
      const covering = rates.filter((rate) => rate.service === service && specificity(rate, to) >= 0);
      const best = Math.max(...covering.map((rate) => specificity(rate, to)));
      const [cheapest] = covering
        .filter((rate) => specificity(rate, to) === best)
        .flatMap((rate) => {
          const cents = getPrice(rate, parcels);
          return cents === null ? [] : [{ id: rate.id, service, label: LABELS[service], carrier: rate.carrier, cents }];
        })
        .sort((a, b) => a.cents - b.cents);
      return cheapest ? [cheapest] : [];
    })
    .sort((a, b) => a.cents - b.cents);
}
