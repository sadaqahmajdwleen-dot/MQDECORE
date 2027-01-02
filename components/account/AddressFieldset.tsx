import type { AddressFields } from "@/lib/account-validation";
import { COUNTRY, toStateCode, US_STATES } from "@/lib/shop/us-states.mjs";
import { SelectField, TextField } from "./fields";

type FieldProps = (name: string, initial?: string) => { name: string; error?: string; defaultValue?: string; onChange: () => void };
type AddressFieldsetProps = {
  field: FieldProps;
  initial: Partial<AddressFields>;
  /** Checkout asks for the name and phone number separately. */
  withContact?: boolean;
};

const states = US_STATES.map(({ code, name }) => ({ value: code, label: name }));

/** U.S. address inputs, shared by Saved Addresses and checkout. */
export default function AddressFieldset({ field, initial, withContact = true }: AddressFieldsetProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {withContact && (
        <>
          <TextField {...field("fullName", initial.fullName)} label="Full name" autoComplete="name" />
          <TextField {...field("phone", initial.phone)} type="tel" label="Phone number" autoComplete="tel" />
        </>
      )}
      <TextField {...field("line1", initial.line1)} label="Street address" autoComplete="address-line1" className="sm:col-span-2" />
      <TextField {...field("line2", initial.line2)} label="Apartment, suite" autoComplete="address-line2" optional className="sm:col-span-2" />
      <TextField {...field("city", initial.city)} label="City" autoComplete="address-level2" className="sm:col-span-2" />
      <SelectField
        {...field("region", toStateCode(initial.region ?? ""))}
        label="State"
        autoComplete="address-level1"
        options={states}
        placeholder="Choose your state"
      />
      <TextField {...field("postalCode", initial.postalCode)} label="ZIP code" autoComplete="postal-code" />
      <SelectField
        name="country"
        label="Country"
        autoComplete="country-name"
        defaultValue={COUNTRY}
        error={field("country").error}
        options={[{ value: COUNTRY, label: COUNTRY }]}
        className="sm:col-span-2"
      />
    </div>
  );
}
