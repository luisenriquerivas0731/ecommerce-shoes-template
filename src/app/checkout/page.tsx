'use client';

import React, { useMemo, useState } from 'react';
import { readCart, cartSubtotalCents, type CartItem } from '@/lib/cart';

type CreateOrderResponse =
  | { ok: true; orderId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const MX_STATES = [
  'Aguascalientes',
  'Baja California',
  'Baja California Sur',
  'Campeche',
  'Chiapas',
  'Chihuahua',
  'Ciudad de México',
  'Coahuila',
  'Colima',
  'Durango',
  'Guanajuato',
  'Guerrero',
  'Hidalgo',
  'Jalisco',
  'México',
  'Michoacán',
  'Morelos',
  'Nayarit',
  'Nuevo León',
  'Oaxaca',
  'Puebla',
  'Querétaro',
  'Quintana Roo',
  'San Luis Potosí',
  'Sinaloa',
  'Sonora',
  'Tabasco',
  'Tamaulipas',
  'Tlaxcala',
  'Veracruz',
  'Yucatán',
  'Zacatecas',
];

function formatMXN(cents: number) {
  return (cents / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

function useCart() {
  const [items, setItems] = React.useState<CartItem[]>([]);

  React.useEffect(() => {
    const refresh = () => setItems(readCart());

    refresh(); // primera carga

    window.addEventListener('tb_cart_updated', refresh);

    window.addEventListener('focus', refresh);

    return () => {
      window.removeEventListener('tb_cart_updated', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return items;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        'mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2',
        'text-white outline-none placeholder:text-white/40',
        'focus:border-white/20 focus:ring-2 focus:ring-white/10',
        props.className || '',
      ].join(' ')}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={[
        'mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2',
        'text-white outline-none',
        'focus:border-white/20 focus:ring-2 focus:ring-white/10',
        props.className || '',
      ].join(' ')}
    />
  );
}

export default function CheckoutPage() {
  const cartItems = useCart();

  const shippingCents = cartItems.length ? 9900 : 0;

  const subtotalCents = useMemo(() => cartSubtotalCents(cartItems), [cartItems]);

  const totalCents = subtotalCents + shippingCents;

  const [form, setForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    company: '',
    address1: '',
    address2: '',
    postalCode: '',
    city: '',
    state: 'Nayarit',
    country: 'México',
    phone: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!cartItems.length) {
      setError('Tu carrito está vacío.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: form.email,
          customerName: `${form.firstName} ${form.lastName}`.trim(),
          shipping: {
            shippingName: `${form.firstName} ${form.lastName}`.trim(),
            shippingPhone: form.phone,
            shippingCity: form.city,
            shippingState: form.state,
            shippingZip: form.postalCode,
            shippingAddress: [
              form.address1,
              form.address2 ? `(${form.address2})` : null,
              form.company ? `Empresa: ${form.company}` : null,
              `${form.city}, ${form.state}, ${form.postalCode}`,
              form.country,
            ]
              .filter(Boolean)
              .join(' | '),
          },
          items: cartItems.map((it) => ({
            variantId: it.variantId,
            quantity: it.quantity,
          })),
        }),
      });

      const data = (await res.json()) as CreateOrderResponse;

      if (!data.ok) {
        setError(data.error || 'No se pudo crear la orden.');
        return;
      }

      // ✅ MVP: podrías limpiar carrito aquí si quieres (después del pago real lo moveremos a webhook)
      // import { clearCart } from "@/lib/cart";
      // clearCart();

      window.location.href = `/checkout/success?orderId=${encodeURIComponent(data.orderId)}`;
    } catch (err: any) {
      setError(err?.message || 'Error inesperado.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* LEFT */}
          <div>
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold">Checkout</h1>
              <a className="text-sm text-white/80 underline hover:text-white" href="/login">
                Iniciar sesión
              </a>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-8">
              <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold">Contacto</h2>
                <div className="mt-3">
                  <label className="text-sm font-medium text-white/80">Correo electrónico</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    required
                    placeholder="tucorreo@email.com"
                  />
                </div>
              </section>

              <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold">Entrega</h2>

                <div className="mt-3">
                  <label className="text-sm font-medium text-white/80">País / Región</label>
                  <Select value={form.country} onChange={(e) => update('country', e.target.value)}>
                    <option>México</option>
                  </Select>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-white/80">Nombre</label>
                    <Input
                      value={form.firstName}
                      onChange={(e) => update('firstName', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white/80">Apellidos</label>
                    <Input
                      value={form.lastName}
                      onChange={(e) => update('lastName', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="text-sm font-medium text-white/80">Empresa (opcional)</label>
                  <Input value={form.company} onChange={(e) => update('company', e.target.value)} />
                </div>

                <div className="mt-3">
                  <label className="text-sm font-medium text-white/80">Dirección</label>
                  <Input
                    value={form.address1}
                    onChange={(e) => update('address1', e.target.value)}
                    required
                  />
                </div>

                <div className="mt-3">
                  <label className="text-sm font-medium text-white/80">
                    Casa, apartamento, etc. (opcional)
                  </label>
                  <Input
                    value={form.address2}
                    onChange={(e) => update('address2', e.target.value)}
                  />
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium text-white/80">Código postal</label>
                    <Input
                      value={form.postalCode}
                      onChange={(e) => update('postalCode', e.target.value)}
                      required
                      inputMode="numeric"
                      pattern="\d{5}"
                      title="Debe tener 5 dígitos"
                      placeholder="63000"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white/80">Ciudad</label>
                    <Input
                      value={form.city}
                      onChange={(e) => update('city', e.target.value)}
                      required
                      placeholder="Tepic"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white/80">Estado</label>
                    <Select
                      value={form.state}
                      onChange={(e) => update('state', e.target.value)}
                      required
                    >
                      {MX_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="text-sm font-medium text-white/80">Teléfono</label>
                  <Input
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    required
                    inputMode="tel"
                    placeholder="3111234567"
                  />
                </div>
              </section>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              <button
                disabled={submitting}
                className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-black disabled:opacity-60"
                type="submit"
              >
                {submitting ? 'Procesando...' : 'Pagar'}
              </button>
            </form>
          </div>

          {/* RIGHT */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="space-y-4">
                {cartItems.length === 0 ? (
                  <div className="text-sm text-white/60">Tu carrito está vacío.</div>
                ) : (
                  cartItems.map((it) => (
                    <div key={it.variantId} className="flex gap-3">
                      <div className="h-16 w-16 flex-none overflow-hidden rounded-md border border-white/10 bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={it.imageUrl || 'https://via.placeholder.com/80'}
                          alt={it.productName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{it.productName}</div>
                        <div className="text-xs text-white/60">
                          Talla: {it.size} • Color: {it.color} • Cantidad: {it.quantity}
                        </div>
                      </div>
                      <div className="text-sm font-semibold">
                        {formatMXN(it.unitPriceCents * it.quantity)}
                      </div>
                    </div>
                  ))
                )}

                <div className="border-t border-white/10 pt-4 text-sm">
                  <div className="flex justify-between text-white/80">
                    <span>Subtotal</span>
                    <span className="font-medium text-white">{formatMXN(subtotalCents)}</span>
                  </div>

                  <div className="mt-2 flex justify-between text-white/80">
                    <span>Envío</span>
                    <span className="font-medium text-white">
                      {cartItems.length ? formatMXN(shippingCents) : '—'}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between text-base font-semibold">
                    <span>Total</span>
                    <span>{formatMXN(totalCents)}</span>
                  </div>

                  <p className="mt-3 text-xs text-white/50">Envío fijo: {formatMXN(9900)} MXN</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
