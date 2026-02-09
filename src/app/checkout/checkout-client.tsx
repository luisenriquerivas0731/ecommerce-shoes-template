'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { readCart, clearCart, cartSubtotalCents, type CartItem } from '@/lib/cart';
import { formatMXNFromCents } from '@/lib/money';

const SHIPPING_CENTS = 9900;

export default function CheckoutClient() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const items: CartItem[] = useMemo(() => readCart(), []);
  const subtotalCents = cartSubtotalCents(items);
  const shippingCents = items.length > 0 ? SHIPPING_CENTS : 0;
  const totalCents = subtotalCents + shippingCents;

  const [form, setForm] = useState({
    customerEmail: '',
    customerName: '',
    shippingName: '',
    shippingPhone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
  });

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

  async function submit() {
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: form.customerEmail,
          customerName: form.customerName || undefined,
          shipping: {
            name: form.shippingName || undefined,
            phone: form.shippingPhone || undefined,
            address: form.address,
            city: form.city || undefined,
            state: form.state || undefined,
            zip: form.zip || undefined,
          },
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setMessage(data?.message ?? 'No se pudo crear la orden.');
        return;
      }

      clearCart();
      setMessage(`✅ Orden creada: ${data.orderId}`);
    } catch (e: any) {
      setMessage(e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <section className="rounded-2xl border p-5">
        <h2 className="text-lg font-semibold">Datos</h2>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field
            label="Email"
            value={form.customerEmail}
            onChange={(v) => setForm((f) => ({ ...f, customerEmail: v }))}
            placeholder="tu@email.com"
          />
          <Field
            label="Nombre (opcional)"
            value={form.customerName}
            onChange={(v) => setForm((f) => ({ ...f, customerName: v }))}
            placeholder="Luis"
          />

          <Field
            label="Nombre para envío (opcional)"
            value={form.shippingName}
            onChange={(v) => setForm((f) => ({ ...f, shippingName: v }))}
            placeholder="Quien recibe"
          />
          <Field
            label="Teléfono (opcional)"
            value={form.shippingPhone}
            onChange={(v) => setForm((f) => ({ ...f, shippingPhone: v }))}
            placeholder="311..."
          />

          <div className="sm:col-span-2">
            <Field
              label="Dirección"
              value={form.address}
              onChange={(v) => setForm((f) => ({ ...f, address: v }))}
              placeholder="Calle, número, colonia..."
            />
          </div>

          <Field
            label="Ciudad (opcional)"
            value={form.city}
            onChange={(v) => setForm((f) => ({ ...f, city: v }))}
            placeholder="Tepic"
          />
          <Field
            label="Estado (opcional)"
            value={form.state}
            onChange={(v) => setForm((f) => ({ ...f, state: v }))}
            placeholder="Nayarit"
          />
          <Field
            label="CP (opcional)"
            value={form.zip}
            onChange={(v) => setForm((f) => ({ ...f, zip: v }))}
            placeholder="63000"
          />
        </div>
      </section>

      <aside className="rounded-2xl border p-5">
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

        {message && (
          <div className="mt-4 rounded-xl border bg-neutral-50 p-3 text-sm">{message}</div>
        )}

        <button
          disabled={loading}
          onClick={submit}
          className="mt-5 w-full rounded-xl bg-black py-3 font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {loading ? 'Procesando...' : 'Crear orden (sin pago)'}
        </button>

        <Link
          href="/cart"
          className="mt-3 block text-center text-sm text-neutral-700 hover:underline"
        >
          Volver al carrito
        </Link>
      </aside>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium">{label}</div>
      <input
        className="w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}
