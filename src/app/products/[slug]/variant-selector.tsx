'use client';

import { useEffect, useMemo, useState } from 'react';

type Variant = {
  id: string;
  size: number;
  color: string;
  stock: number;
};

export default function VariantSelector({
  variants,
  onSelect,
}: {
  variants: Variant[];
  onSelect: (selected: Variant | null) => void;
}) {
  const sizes = useMemo(
    () => Array.from(new Set(variants.map((v) => v.size))).sort((a, b) => a - b),
    [variants],
  );
  const colors = useMemo(() => Array.from(new Set(variants.map((v) => v.color))), [variants]);

  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const selectedVariant = useMemo(() => {
    if (selectedSize == null || selectedColor == null) return null;
    return variants.find((v) => v.size === selectedSize && v.color === selectedColor) ?? null;
  }, [variants, selectedSize, selectedColor]);

  useEffect(() => {
    onSelect(selectedVariant);
  }, [selectedVariant, onSelect]);

  return (
    <div className="space-y-4">
      {/* Tallas */}
      <div>
        <p className="mb-2 text-sm font-medium">Talla</p>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              onClick={() => setSelectedSize(size)}
              className={`rounded-lg border px-3 py-1 text-sm ${
                selectedSize === size ? 'bg-black text-white' : 'bg-white'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Colores */}
      <div>
        <p className="mb-2 text-sm font-medium">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setSelectedColor(color)}
              className={`rounded-lg border px-3 py-1 text-sm ${
                selectedColor === color ? 'bg-black text-white' : 'bg-white'
              }`}
            >
              {color}
            </button>
          ))}
        </div>
      </div>

      {/* Stock */}
      <div className="text-sm text-neutral-600">
        {selectedVariant
          ? selectedVariant.stock > 0
            ? `Stock: ${selectedVariant.stock}`
            : 'Sin stock'
          : 'Elige talla y color'}
      </div>
    </div>
  );
}
