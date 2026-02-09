import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatMXNFromCents } from '@/lib/money';

export const dynamic = 'force-dynamic'; // ensure DB fetch in dev
export const runtime = 'nodejs';

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    include: {
      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
      variants: {
        where: { isActive: true },
        select: { stock: true },
      },
    },
  });

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Productos</h1>
          <p className="text-sm text-neutral-600">Tienda demo (plantilla) — precios en MXN.</p>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const img = p.images[0]?.url ?? 'https://placehold.co/800x800/png';
          const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);

          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
                {/* next/image needs remotePatterns later; for now use img tag to keep it simple */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={p.name}
                  className="h-full w-full object-cover transition group-hover:scale-[1.02]"
                />
              </div>

              <div className="space-y-1 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-medium">{p.name}</h2>
                  <span className="shrink-0 font-semibold">{formatMXNFromCents(p.priceCents)}</span>
                </div>

                <p className="text-sm text-neutral-600">
                  {p.brand ?? '—'} · {p.category ?? '—'}
                </p>

                <div className="pt-2 text-xs text-neutral-600">
                  {totalStock > 0 ? `${totalStock} en stock` : 'Sin stock'}
                </div>
              </div>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
