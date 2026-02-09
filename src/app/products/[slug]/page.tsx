import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import BuyBoxClient from './buy-box-client';

type Props = {
  params: Promise<{ slug?: string }>;
};

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

  if (!slug) return notFound();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: {
        where: { isActive: true },
        orderBy: [{ size: 'asc' }, { color: 'asc' }],
      },
    },
  });

  if (!product) return notFound();

  const imageUrl = product.images[0]?.url ?? 'https://placehold.co/800x800/png';

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border bg-neutral-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={product.name} className="w-full object-cover" />
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold">{product.name}</h1>
            <p className="text-sm text-neutral-600">
              {product.brand ?? '—'} · {product.category ?? '—'}
            </p>
          </div>

          <BuyBoxClient
            product={{
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              imageUrl,
              variants: product.variants,
            }}
          />

          {product.description && <p className="text-sm text-neutral-700">{product.description}</p>}
        </div>
      </div>
    </main>
  );
}
