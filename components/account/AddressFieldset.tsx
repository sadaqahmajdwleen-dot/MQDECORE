import type { AddressFields } from "@/lib/account-validation";
import { TextField } from "./fields";

type FieldProps = (name: string, initial?: string) => { name: string; error?: string; defaultValue?: string; onChange: () => void };

/** Address inputs, shared by Saved Addresses and checkout. */
export default function AddressFieldset({ field, initial }: { field: FieldProps; initial: Partial<AddressFields> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField {...field("fullName", initial.fullName)} label="Full name" autoComplete="name" />
      <TextField {...field("phone", initial.phone)} type="tel" label="Phone number" autoComplete="tel" />
      <TextField {...field("line1", initial.line1)} label="Street address" autoComplete="address-line1" className="sm:col-span-2" />
      <TextField {...field("line2", initial.line2)} label="Building, floor, apartment" autoComplete="address-line2" optional className="sm:col-span-2" />
      <TextField {...field("city", initial.city)} label="City" autoComplete="address-level2" />
      <TextField {...field("region", initial.region)} label="State or region" autoComplete="address-level1" optional />
      <TextField {...field("postalCode", initial.postalCode)} label="Postal code" autoComplete="postal-code" optional />
      <TextField {...field("country", initial.country)} label="Country" autoComplete="country-name" />
    </div>
  );
}
