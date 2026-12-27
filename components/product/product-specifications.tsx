import { Layers, Link2, Maximize, Package, Ruler, Weight } from "lucide-react";
import type { Product } from "./products";

export default function ProductSpecifications({ product, size }: { product: Product; size: string }) {
  const details = [
    { label: "Dimensions", value: product.specifications.dimensions, icon: Ruler },
    { label: "Material", value: product.specifications.material, icon: Layers },
    { label: "Weight", value: product.specifications.weight, icon: Weight },
    { label: "Closure", value: product.specifications.closure, icon: Link2 },
    { label: "Includes", value: product.includes, icon: Package },
    { label: "Sizing", value: product.sizeOptions.length ? `${product.sizeLabel}: ${size}` : "Free size", icon: Maximize },
  ];

  return (
    <section aria-label="Product specifications" className="mt-8">
      <dl className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-[9px] uppercase tracking-[0.1em] text-muted">
              <Icon size={12} strokeWidth={1.3} aria-hidden="true" />{label}
            </dt>
            <dd className="mt-2 text-xs leading-6 text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[10px] leading-5 text-muted">Dimensions and weights are approximate.</p>
    </section>
  );
}
