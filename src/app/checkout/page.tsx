'use client';

import { useState } from 'react';
import Link from 'next/link';
import { readCart, clearCart } from '@/lib/cart';

export default function CheckoutPage() {
  const [email, setEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    try {
      setLoading(true);

      const items = readCart();
      if (!items || items.length === 0) {
        alert('Tu carrito está vacío.');
        return;
      }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          customerEmail: email,
          shippingAddress,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error('Checkout error response:', data);
        alert(data?.error ?? data?.detail ?? 'Error en checkout');
        return;
      }

      clearCart();
      window.location.href = `/order/${data.orderId}`;
    } catch (err) {
      console.error('Checkout exception:', err);
      alert('Error inesperado al pagar. Revisa consola/terminal.');
    } finally {
      setLoading(false);
    }
  }

  const canPay = email.trim().length > 3 && shippingAddress.trim().length > 6 && !loading;

  return (
    <main style={{ padding: 24 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Checkout</h1>

      <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
        <Link href="/cart">← Volver al carrito</Link>
        <Link href="/products">Seguir comprando</Link>
      </div>

      <label style={{ display: 'block', marginTop: 12, fontWeight: 700 }}>Email</label>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="tuemail@email.com"
        style={{
          marginTop: 6,
          width: 360,
          height: 40,
          borderRadius: 10,
          border: '1px solid #ddd',
          padding: '0 12px',
        }}
      />

      <label style={{ display: 'block', marginTop: 12, fontWeight: 700 }}>Dirección de envío</label>
      <input
        value={shippingAddress}
        onChange={(e) => setShippingAddress(e.target.value)}
        placeholder="Calle, número, colonia, ciudad, estado, CP"
        style={{
          marginTop: 6,
          width: 520,
          height: 40,
          borderRadius: 10,
          border: '1px solid #ddd',
          padding: '0 12px',
        }}
      />

      <button
        style={{
          marginTop: 14,
          height: 44,
          borderRadius: 12,
          border: 'none',
          background: canPay ? '#111' : '#999',
          color: '#fff',
          fontWeight: 800,
          cursor: canPay ? 'pointer' : 'not-allowed',
          padding: '0 16px',
        }}
        onClick={handleCheckout}
        disabled={!canPay}
        title={!canPay ? 'Completa email y dirección' : 'Crear orden'}
      >
        {loading ? 'Procesando…' : 'Pagar'}
      </button>
    </main>
  );
}
