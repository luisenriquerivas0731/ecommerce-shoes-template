'use client';

import { useState } from 'react';
import VariantSelector from './variant-selector';

type Variant = {
  id: string;
  size: number;
  color: string;
  stock: number;
  priceCents?: number | null;
};

export default function BuyBoxClient({
  product,
}: {
  product: {
    slug: string;
    name: string;
    priceCents: number;
    imageUrl?: string;
    variants: Variant[];
  };
}) {
  const [selected, setSelected] = useState<Variant | null>(null);

  return (
    <div className="space-y-4">
      <VariantSelector variants={product.variants} onSelect={setSelected} />

      <button
        onClick={() => {
          if (!selected) return alert('Elige talla y color');
          if (selected.stock <= 0) return alert('Sin stock');

          import('@/lib/cart').then(({ addToCart }) => {
            addToCart({
              variantId: selected.id,
              productSlug: product.slug,
              productName: product.name,
              size: selected.size,
              color: selected.color,
              unitPriceCents: selected.priceCents ?? product.priceCents,
              quantity: 1,
              imageUrl: product.imageUrl,
            });
            alert(`Agregado: ${product.name} (${selected.size} / ${selected.color})`);
          });
        }}
        className="w-full rounded-xl bg-black py-3 font-medium text-white transition hover:bg-neutral-800"
      >
        Agregar al carrito
      </button>
    </div>
  );
}
