import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const ALLOWED = new Set(['CREATED', 'PAID', 'SHIPPED']);

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const status = body?.status;

    if (!ALLOWED.has(status)) {
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 });
    }

    await prisma.order.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: 'Error actualizando status', detail: err?.message ?? String(err) },
      { status: 500 },
    );
  }
}
