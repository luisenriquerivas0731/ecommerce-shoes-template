import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatMXNFromCents } from '@/lib/money';

function formatDateMX(date: Date) {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function statusBadge(status: string) {
  const base = 'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold';

  if (status === 'PAID') return `${base} bg-green-100 text-green-800`;
  if (status === 'SHIPPED') return `${base} bg-blue-100 text-blue-800`;
  return `${base} bg-neutral-100 text-neutral-800`; // CREATED, etc.
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          variant: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } },
            },
          },
        },
      },
    },
  });

  if (!order) return notFound();

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Orden creada 🎉</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Gracias por tu compra. Aquí tienes el resumen.
          </p>
        </div>

        <span className={statusBadge(String(order.status))}>{String(order.status)}</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Items */}
        <section className="space-y-3 lg:col-span-2">
          <h2 className="text-lg font-semibold">Productos</h2>

          {order.items.map((it) => {
            const img = it.variant?.images?.[0]?.url;

            return (
              <div key={it.id} className="rounded-2xl border p-4">
                <div className="flex gap-4">
                  <div className="h-20 w-20 overflow-hidden rounded-xl bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img ?? 'https://placehold.co/400x400/png'}
                      alt={it.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{it.productName}</p>
                        <p className="text-sm text-neutral-600">
                          SKU: <span className="font-mono">{it.sku}</span>
                        </p>
                        <p className="text-sm text-neutral-600">
                          Talla {it.size} · {it.color}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold">{formatMXNFromCents(it.unitPriceCents)}</p>
                        <p className="text-sm text-neutral-600">Cantidad: {it.quantity}</p>
                        <p className="mt-1 text-sm font-semibold">
                          {formatMXNFromCents(it.unitPriceCents * it.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="mt-4 flex gap-3">
            <Link
              href="/products"
              className="rounded-xl border px-4 py-2 text-sm hover:bg-neutral-50"
            >
              Seguir comprando
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:bg-neutral-800"
            >
              Ir al inicio
            </Link>
          </div>
        </section>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border p-5">
          <h2 className="text-lg font-semibold">Resumen</h2>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">ID</span>
              <span className="font-mono text-xs">{order.id}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-neutral-600">Fecha</span>
              <span className="font-medium">{formatDateMX(order.createdAt)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-neutral-600">Email</span>
              <span className="font-medium">{order.customerEmail}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-neutral-600">Dirección</span>
              <span className="ml-3 text-right font-medium">{order.shippingAddress}</span>
            </div>

            <hr className="my-3" />

            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-medium">{formatMXNFromCents(order.subtotalCents)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-neutral-600">Envío</span>
              <span className="font-medium">{formatMXNFromCents(order.shippingCents)}</span>
            </div>

            <div className="mt-2 flex justify-between border-t pt-3 text-base">
              <span className="font-semibold">Total</span>
              <span className="font-semibold">{formatMXNFromCents(order.totalCents)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
