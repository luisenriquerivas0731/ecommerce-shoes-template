import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatMXNFromCents } from '@/lib/money';

function formatDateMX(date: Date) {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { items: true },
  });

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin · Órdenes</h1>
        <Link href="/products" className="text-sm hover:underline">
          Volver a tienda
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="p-3">Fecha</th>
              <th className="p-3">ID</th>
              <th className="p-3">Email</th>
              <th className="p-3">Status</th>
              <th className="p-3">Items</th>
              <th className="p-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t">
                <td className="p-3">{formatDateMX(o.createdAt)}</td>
                <td className="p-3 font-mono text-xs">
                  <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                    {o.id}
                  </Link>
                </td>
                <td className="p-3">{o.customerEmail}</td>
                <td className="p-3">{String(o.status)}</td>
                <td className="p-3">{o.items.length}</td>
                <td className="p-3 text-right font-semibold">{formatMXNFromCents(o.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
