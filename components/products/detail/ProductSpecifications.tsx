import ButtonLink from "@/components/ui/Button";
import { FileTextIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/catalog";

/**
 * Verified specifications only (from the product record), plus the variant
 * table when one page covers several item codes. Never invents missing data.
 */
export default function ProductSpecifications({ product }: { product: Product }) {
  const specs = product.specifications ?? [];

  return (
    <div className="grid max-w-4xl gap-6">
      {specs.length > 0 && (
        <dl className="divide-y divide-[#efe8da] rounded-md bg-white ring-1 ring-[#e7dfd0]">
          {specs.map((spec) => (
            <div key={spec.label} className="grid gap-1 px-5 py-3.5 text-sm sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-4 sm:px-6">
              <dt className="font-medium text-onyx">{spec.label}</dt>
              <dd className="text-neutral-700">{spec.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {product.variants && product.variants.length > 0 && (
        <div className="overflow-hidden rounded-md bg-white ring-1 ring-[#e7dfd0]">
          <table className="w-full text-left text-sm">
            <caption className="border-b border-[#efe8da] px-5 py-3 text-left font-semibold text-onyx sm:px-6">
              Available variants
            </caption>
            <thead className="bg-[#f8f5ef] text-[11px] tracking-[0.14em] text-neutral-500 uppercase">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold sm:px-6">Item code</th>
                <th scope="col" className="px-5 py-2.5 font-semibold sm:px-6">Variant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe8da]">
              {product.variants.map((variant) => (
                <tr key={variant.code}>
                  <td className="px-5 py-3 font-semibold whitespace-nowrap text-onyx tabular-nums sm:px-6">{variant.code}</td>
                  <td className="px-5 py-3 text-neutral-700 sm:px-6">{variant.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col gap-5 rounded-md bg-white p-6 ring-1 ring-[#e7dfd0] sm:flex-row sm:items-center sm:p-7">
        <FileTextIcon className="size-9 shrink-0 text-antique" />
        <div className="flex-1">
          <h3 className="font-display text-lg font-semibold text-onyx">
            {specs.length > 0 ? "Need more detail?" : "Specifications on request"}
          </h3>
          <p className="mt-1 text-sm leading-6 text-neutral-700">
            Exact dimensions, materials and finish options for {product.name} are confirmed with your
            quote, so you always receive current data for the product supplied.
          </p>
        </div>
        <ButtonLink href={`/contact?product=${product.slug}#contact-form`} variant="outlineDark" className="shrink-0">
          Request specifications
        </ButtonLink>
      </div>
    </div>
  );
}
