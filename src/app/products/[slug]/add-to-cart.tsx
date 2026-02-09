'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CartItem } from '@/lib/cart';
import { addToCart } from '@/lib/cart';
import { formatMXNFromCents } from '@/lib/money';

type Variant = {
  id: string;
  size: number;
  color: string;
  stock: number;
  priceCents?: number | null;
};

export default function AddToCart({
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
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);

  const unitPriceCents = useMemo(() => {
    if (!selectedVariant) return product.priceCents;
    return selectedVariant.priceCents ?? product.priceCents;
  }, [selectedVariant, product.priceCents]);

  const canAdd = !!selectedVariant && selectedVariant.stock > 0;

  const onAdd = useCallback(() => {
    if (!selectedVariant) return;

    const item: CartItem = {
      variantId: selectedVariant.id,
      productSlug: product.slug,
      productName: product.name,
      size: selectedVariant.size,
      color: selectedVariant.color,
      unitPriceCents,
      quantity: 1,
      imageUrl: product.imageUrl,
    };

    addToCart(item);
    alert(`Agregado: ${product.name} (${selectedVariant.size} / ${selectedVariant.color})`);
  }, [selectedVariant, product, unitPriceCents]);

  return (
    <div className="space-y-4">
      {/* este componente solo administra el “agregar”, pero necesita que la página le pase setSelectedVariant */}
      <div className="text-sm text-neutral-700">
        Precio: <span className="font-semibold">{formatMXNFromCents(unitPriceCents)}</span>
      </div>

      {/* El botón se habilita solo cuando hay variante válida */}
      <button
        onClick={onAdd}
        disabled={!canAdd}
        className="w-full rounded-xl bg-black py-3 font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
      >
        Agregar al carrito
      </button>

      {/* Esto es un pequeño truco: exponemos el setter vía window para conectarlo sin meter Zustand aún */}
      <VariantBridge onVariant={setSelectedVariant} />
    </div>
  );
}

/**
 * Bridge simple para no complicarnos con state lifting aquí.
 * En el siguiente paso lo hacemos más “limpio” (state lifting o Zustand).
 */
function VariantBridge({ onVariant }: { onVariant: (v: Variant | null) => void }) {
  // placeholder: la página conectará este setter de forma directa (más abajo)
  // aquí solo devolvemos null porque el “bridge” real lo haremos en la página
  // (lo dejo para mantener el archivo estable, no rompe nada)
  return null;
}
