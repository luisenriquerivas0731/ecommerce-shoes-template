import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import StatusUpdater from './status-updater';
import { formatMXNFromCents } from '@/lib/money';

function formatDateMX(date: Date) {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) return notFound();

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Orden</h1>
          <p className="mt-1 font-mono text-xs text-neutral-600">{order.id}</p>
        </div>
        <Link href="/admin/orders" className="text-sm hover:underline">
          ← Volver
        </Link>
      </div>

      <div className="mt-6 grid gap-6 rounded-2xl border p-5">
        <div className="grid gap-2 text-sm">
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
        </div>

        <div className="rounded-xl border p-4">
          <h2 className="font-semibold">Status</h2>
          <p className="text-sm text-neutral-600">
            Actual: <span className="font-semibold">{String(order.status)}</span>
          </p>

          <div className="mt-3">
            <StatusUpdater orderId={order.id} currentStatus={String(order.status)} />
          </div>
        </div>

        <div className="rounded-xl border p-4">
          <h2 className="font-semibold">Items</h2>
          <div className="mt-3 space-y-2 text-sm">
            {order.items.map((it) => (
              <div key={it.id} className="flex justify-between">
                <div>
                  <div className="font-medium">{it.productName}</div>
                  <div className="text-neutral-600">
                    SKU {it.sku} · Talla {it.size} · {it.color} · x{it.quantity}
                  </div>
                </div>
                <div className="font-semibold">
                  {formatMXNFromCents(it.unitPriceCents * it.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-medium">{formatMXNFromCents(order.subtotalCents)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Envío</span>
              <span className="font-medium">{formatMXNFromCents(order.shippingCents)}</span>
            </div>
            <div className="mt-2 flex justify-between text-base">
              <span className="font-semibold">Total</span>
              <span className="font-semibold">{formatMXNFromCents(order.totalCents)}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
