'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function CheckoutSuccessPage() {
  const params = useSearchParams();
  const orderId = params.get('orderId');

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
          <span className="text-2xl">✅</span>
        </div>

        <h1 className="text-2xl font-semibold">¡Orden creada!</h1>

        <p className="mt-2 text-sm text-white/70">
          Gracias por tu compra. Hemos recibido tu pedido correctamente.
        </p>

        {orderId && (
          <div className="mt-4 rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-xs break-all text-white/70">
            Order ID: <span className="font-mono text-white">{orderId}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-white px-4 py-2 font-semibold text-black hover:bg-gray-200"
          >
            Seguir comprando
          </Link>

          <Link href="/" className="text-sm text-white/70 underline hover:text-white">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
