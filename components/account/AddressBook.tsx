"use client";

import { useEffect, useRef, useState } from "react";
import { showToast } from "@/components/shop/store";
import { buttonClasses } from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/Icons";
import { deleteAddress, saveAddress, setDefaultAddress } from "@/lib/account-actions";
import { validateAddress, type AddressFields } from "@/lib/account-validation";
import type { Address } from "@/lib/server/addresses";
import AddressFieldset from "./AddressFieldset";
import { SubmitButton, useActionForm } from "./fields";

const actionClass =
  "min-h-11 rounded-sm text-[15px] font-bold text-gold-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-gold";

export default function AddressBook({ addresses, contact }: { addresses: Address[]; contact: Partial<AddressFields> }) {
  /** An address id, "new", or null while the list is shown. */
  const [editing, setEditing] = useState<string | null>(null);
  const edited = addresses.find((address) => address.id === editing);

  if (editing) {
    return <AddressForm key={editing} id={edited?.id} initial={edited ?? contact} onClose={() => setEditing(null)} />;
  }

  return (
    <div className="space-y-5">
      {addresses.length === 0 ? (
        <p className="rounded-lg bg-white p-7 text-base leading-7 text-ink ring-1 ring-[#e7dfd0]">
          You have not saved an address yet. Add one to fill in checkout with a single click.
        </p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className={`flex flex-col rounded-lg bg-white p-5 ring-1 sm:p-6 ${address.isDefault ? "ring-gold-dark" : "ring-[#e7dfd0]"}`}>
              {address.isDefault === 1 && <p className="mb-1 text-[13px] font-bold text-gold-dark">Default address</p>}
              <h2 className="font-display text-xl font-semibold text-espresso">{address.fullName}</h2>
              <p className="mt-1.5 text-base leading-7 text-ink">
                {[address.line1, address.line2].filter(Boolean).join(", ")}
                <br />
                {[address.city, address.region, address.postalCode, address.country].filter(Boolean).join(", ")}
                <br />
                {address.phone}
              </p>
              <div className="mt-auto flex flex-wrap gap-x-5 pt-3">
                <button type="button" className={actionClass} onClick={() => setEditing(address.id)} aria-label={`Edit address: ${address.line1}`}>
                  Edit
                </button>
                <form action={deleteAddress}>
                  <input type="hidden" name="id" value={address.id} />
                  <button type="submit" className={actionClass} aria-label={`Delete address: ${address.line1}`}>
                    Delete
                  </button>
                </form>
                {address.isDefault !== 1 && (
                  <form action={setDefaultAddress}>
                    <input type="hidden" name="id" value={address.id} />
                    <button type="submit" className={actionClass} aria-label={`Make default: ${address.line1}`}>
                      Make default
                    </button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => setEditing("new")} className={buttonClasses("primary", "lg")}>
        <PlusIcon className="size-4" strokeWidth={2} />
        Add Address
      </button>
    </div>
  );
}

function AddressForm({ id, initial, onClose }: { id?: string; initial: Partial<AddressFields>; onClose: () => void }) {
  const form = useActionForm(saveAddress, (read) =>
    validateAddress({
      fullName: read("fullName"),
      phone: read("phone"),
      line1: read("line1"),
      line2: read("line2"),
      city: read("city"),
      region: read("region"),
      postalCode: read("postalCode"),
      country: read("country"),
    }),
  );
  const saved = form.state.status === "success";
  const close = useRef(onClose);
  useEffect(() => {
    if (!saved) return;
    showToast("Address saved.");
    close.current();
  }, [saved]);

  return (
    <form {...form.formProps} className="max-w-[720px] space-y-5 rounded-lg bg-white p-5 ring-1 ring-[#e7dfd0] sm:p-7">
      <h2 className="font-display text-2xl font-semibold text-espresso">{id ? "Edit address" : "New address"}</h2>
      {id && <input type="hidden" name="id" value={id} />}
      {form.message}
      <AddressFieldset field={form.field} initial={initial} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton pending={form.pending} pendingLabel="Saving…">
          Save Address
        </SubmitButton>
        <button type="button" onClick={onClose} className={buttonClasses("outlineDark", "lg")}>
          Cancel
        </button>
      </div>
    </form>
  );
}
