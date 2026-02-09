import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const FLAT_SHIPPING_CENTS = 9900;

type Body = {
  customerEmail: string;
  customerName?: string;

  shipping: {
    shippingName?: string;
    shippingPhone?: string;
    shippingAddress: string;
    shippingCity?: string;
    shippingState?: string;
    shippingZip?: string;
  };

  items: Array<{
    variantId: string;
    quantity: number;
  }>;
};

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    // --- Validaciones mínimas ---
    if (!body?.customerEmail || !isEmail(body.customerEmail)) {
      return NextResponse.json({ ok: false, error: 'Email inválido.' }, { status: 400 });
    }

    if (!body?.shipping?.shippingAddress || body.shipping.shippingAddress.trim().length < 5) {
      return NextResponse.json({ ok: false, error: 'Dirección inválida.' }, { status: 400 });
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ ok: false, error: 'Carrito vacío.' }, { status: 400 });
    }

    const items = body.items
      .map((it) => ({
        variantId: String(it.variantId),
        quantity: Math.floor(Number(it.quantity)),
      }))
      .filter((it) => it.variantId && it.quantity > 0 && it.quantity <= 99);

    if (items.length === 0) {
      return NextResponse.json({ ok: false, error: 'Items inválidos.' }, { status: 400 });
    }

    const variantIds = [...new Set(items.map((i) => i.variantId))];

    // --- Cargar variantes desde DB para snapshot + precios ---
    // ⚠️ Ajusta los selects si tu Variant tiene nombres diferentes.
    // Necesitamos: sku, size, color, priceCents y el nombre del producto
    const variants = await prisma.variant.findMany({
      where: { id: { in: variantIds } },
      select: {
        id: true,
        sku: true,
        size: true,
        color: true,
        priceCents: true,
        stock: true, // si lo tienes
        product: {
          select: { name: true },
        },
      },
    });

    const byId = new Map(variants.map((v) => [v.id, v]));

    for (const it of items) {
      const v = byId.get(it.variantId);
      if (!v) {
        return NextResponse.json(
          { ok: false, error: `Variant no existe: ${it.variantId}` },
          { status: 400 },
        );
      }

      if (typeof v.priceCents !== 'number' || v.priceCents < 0) {
        return NextResponse.json(
          { ok: false, error: `Precio inválido en variant ${it.variantId}` },
          { status: 400 },
        );
      }

      if (!v.product?.name) {
        return NextResponse.json(
          { ok: false, error: `Variant ${it.variantId} no tiene producto asociado.` },
          { status: 400 },
        );
      }

      if (typeof v.stock === 'number' && it.quantity > v.stock) {
        return NextResponse.json(
          { ok: false, error: `Sin stock suficiente para variant ${it.variantId}` },
          { status: 400 },
        );
      }
    }

    const subtotalCents = items.reduce((acc, it) => {
      const v = byId.get(it.variantId)!;
      return acc + v.priceCents * it.quantity;
    }, 0);

    const shippingCents = FLAT_SHIPPING_CENTS;
    const totalCents = subtotalCents + shippingCents;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          customerEmail: body.customerEmail,
          customerName: body.customerName || null,

          shippingName: body.shipping.shippingName || null,
          shippingPhone: body.shipping.shippingPhone || null,
          shippingAddress: body.shipping.shippingAddress,
          shippingCity: body.shipping.shippingCity || null,
          shippingState: body.shipping.shippingState || null,
          shippingZip: body.shipping.shippingZip || null,

          currency: 'MXN',
          subtotalCents,
          shippingCents,
          totalCents,

          status: 'CREATED',

          items: {
            create: items.map((it) => {
              const v = byId.get(it.variantId)!;
              return {
                variantId: it.variantId,

                // snapshot
                productName: v.product.name,
                sku: v.sku,
                size: v.size,
                color: v.color,

                unitPriceCents: v.priceCents,
                quantity: it.quantity,
              };
            }),
          },
        },
        select: { id: true },
      });

      // (Opcional) decrementar stock al crear orden
      // Si prefieres decrementar stock hasta que pague (mejor), comenta esto.
      /*for (const it of items) {
        const v = byId.get(it.variantId)!;
        if (typeof v.stock === 'number') {
          await tx.variant.update({
            where: { id: it.variantId },
            data: { stock: { decrement: it.quantity } },
          });
        }
      }
      */
      return created;
    });

    return NextResponse.json({ ok: true, orderId: order.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { ok: false, error: 'Error interno creando la orden.' },
      { status: 500 },
    );
  }
}
