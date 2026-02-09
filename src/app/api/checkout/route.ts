import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

const SHIPPING_CENTS = 9900;

type IncomingItem = {
  variantId: string;
  quantity: number;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const items = body?.items;
    const customerEmail = body?.customerEmail;
    const shippingAddress = body?.shippingAddress;

    if (!customerEmail || typeof customerEmail !== 'string') {
      return NextResponse.json({ error: 'Falta email' }, { status: 400 });
    }

    if (!shippingAddress || typeof shippingAddress !== 'string') {
      return NextResponse.json({ error: 'Falta dirección' }, { status: 400 });
    }

    if (!customerEmail || typeof customerEmail !== 'string') {
      return NextResponse.json({ error: 'Falta customerEmail' }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Carrito vacío o inválido' }, { status: 400 });
    }

    // Sanitiza quantities
    const cleanItems = items
      .filter((i) => i?.variantId && Number.isFinite(i.quantity))
      .map((i) => ({ variantId: i.variantId, quantity: Math.max(1, Math.floor(i.quantity)) }));

    if (cleanItems.length === 0) {
      return NextResponse.json({ error: 'Items inválidos' }, { status: 400 });
    }

    const variantIds = cleanItems.map((i) => i.variantId);

    // ⚠️ OJO: aquí depende de tu schema Variant
    const variants = await prisma.variant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true }, // si truena, el nombre de la relación no es "product"
    });

    if (variants.length === 0) {
      return NextResponse.json({ error: 'No se encontraron variantes' }, { status: 400 });
    }

    let subtotalCents = 0;

    const orderItems = cleanItems.map((i) => {
      const v = variants.find((x) => x.id === i.variantId);
      if (!v) throw new Error(`Variant no encontrada: ${i.variantId}`);

      if (v.stock < i.quantity) {
        throw new Error(`Sin stock para ${v.sku}`);
      }

      const unitPriceCents = v.priceCents ?? v.product.priceCents;

      // usamos lineTotal solo para sumar subtotal, NO lo guardamos en DB
      const lineTotalCents = unitPriceCents * i.quantity;
      subtotalCents += lineTotalCents;

      return {
        variantId: v.id,
        productName: v.product.name,
        sku: v.sku,
        size: v.size,
        color: v.color,
        unitPriceCents,
        quantity: i.quantity,
      };
    });

    const shippingCents = cleanItems.length > 0 ? SHIPPING_CENTS : 0;
    const totalCents = subtotalCents + shippingCents;

    const order = await prisma.order.create({
      data: {
        customerEmail,
        shippingAddress,
        subtotalCents,
        shippingCents,
        totalCents,
        currency: 'MXN',
        items: { create: orderItems },
      },
    });

    await prisma.$transaction(
      orderItems.map((i) =>
        prisma.variant.update({
          where: { id: i.variantId },
          data: { stock: { decrement: i.quantity } },
        }),
      ),
    );

    return NextResponse.json({ orderId: order.id });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: 'Error creando la orden', detail: err?.message ?? String(err) },
      { status: 500 },
    );
  }
}
