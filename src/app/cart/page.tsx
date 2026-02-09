import CartClient from './cart-client';
import Link from 'next/link';

export default function CartPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Carrito</h1>
      <p className="mt-1 text-sm text-neutral-600">Envío fijo: $99 MXN (se calcula al final).</p>

      <div className="mt-6">
        <CartClient />
      </div>
    </main>
  );
}
