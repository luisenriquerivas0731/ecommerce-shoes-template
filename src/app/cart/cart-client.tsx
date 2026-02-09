'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  cartSubtotalCents,
  clearCart,
  readCart,
  removeFromCart,
  updateQty,
  type CartItem,
} from '@/lib/cart';
import { formatMXNFromCents } from '@/lib/money';
import Link from 'next/link';

const SHIPPING_CENTS = 9900; // $99 MXN

export default function CartClient() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const load = () => setItems(readCart());
    load();

    // listen for updates from other tabs/components
    const onUpdate = () => load();
    window.addEventListener('tb_cart_updated', onUpdate);
    return () => window.removeEventListener('tb_cart_updated', onUpdate);
  }, []);

  const subtotalCents = useMemo(() => cartSubtotalCents(items), [items]);
  const shippingCents = items.length > 0 ? SHIPPING_CENTS : 0;
  const totalCents = subtotalCents + shippingCents;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border p-6">
        <p className="text-neutral-700">Tu carrito está vacío.</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-xl bg-black px-4 py-2 text-white hover:bg-neutral-800"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Items */}
      <section className="space-y-3 lg:col-span-2">
        {items.map((i) => (
          <div key={i.variantId} className="rounded-2xl border p-4">
            <div className="flex gap-4">
              <div className="h-24 w-24 overflow-hidden rounded-xl bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={i.imageUrl ?? 'https://placehold.co/400x400/png'}
                  alt={i.productName}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{i.productName}</p>
                    <p className="text-sm text-neutral-600">
                      Talla {i.size} · {i.color}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">{formatMXNFromCents(i.unitPriceCents)}</p>
                    <button
                      className="mt-1 text-sm text-red-600 hover:underline"
                      onClick={() => {
                        removeFromCart(i.variantId);
                        setItems(readCart());
                      }}
                    >
                      Quitar
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm text-neutral-600">Cantidad:</span>
                  <button
                    className="rounded-lg border px-2 py-1"
                    onClick={() => {
                      updateQty(i.variantId, i.quantity - 1);
                      setItems(readCart());
                    }}
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{i.quantity}</span>
                  <button
                    className="rounded-lg border px-2 py-1"
                    onClick={() => {
                      updateQty(i.variantId, i.quantity + 1);
                      setItems(readCart());
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          className="rounded-xl border px-4 py-2 text-sm hover:bg-neutral-50"
          onClick={() => {
            clearCart();
            setItems([]);
          }}
        >
          Vaciar carrito
        </button>
      </section>

      {/* Resumen */}
      <aside className="h-fit rounded-2xl border p-5">
        <h2 className="text-lg font-semibold">Resumen</h2>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-600">Subtotal</span>
            <span className="font-medium">{formatMXNFromCents(subtotalCents)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-600">Envío</span>
            <span className="font-medium">{formatMXNFromCents(shippingCents)}</span>
          </div>

          <div className="mt-2 flex justify-between border-t pt-3 text-base">
            <span className="font-semibold">Total</span>
            <span className="font-semibold">{formatMXNFromCents(totalCents)}</span>
          </div>
        </div>

        {/* checkout vendrá en el paso 5 */}
        <Link
          href="/checkout"
          className="mt-5 block w-full rounded-xl bg-black py-3 text-center font-medium text-white hover:bg-neutral-800"
        >
          Continuar a checkout
        </Link>

        <Link
          href="/products"
          className="mt-3 block text-center text-sm text-neutral-700 hover:underline"
        >
          Seguir comprando
        </Link>
      </aside>
    </div>
  );
}
