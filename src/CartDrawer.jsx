import { useEffect, useState } from 'react';
import { calcTotals, formatMoney, removeItem, setQty, itemCount } from './cart.js';

const rate = Number(import.meta.env.VITE_TAX_RATE);
const TAX = { taxRate: Number.isFinite(rate) ? rate : 0.08 };

export default function CartDrawer({ open, onClose, cart, setCart }) {
  const [step, setStep] = useState('cart'); // cart | checkout | done
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const totals = calcTotals(cart, TAX);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const close = () => { onClose(); if (step === 'done') setStep('cart'); };

  function placeOrder(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setTimeout(() => { // simulated payment: no real data leaves the browser
      setOrder({ id: `ORD-${Date.now().toString(36).toUpperCase()}`, email: f.get('email'), count: itemCount(cart), total: totals.total });
      setCart([]); setBusy(false); setStep('done');
    }, 1200);
  }

  return (
    <>
      <div className={`overlay${open ? ' show' : ''}`} onClick={close} />
      <aside className={`drawer${open ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label="Shopping cart" aria-hidden={!open}>
        <div className="drawer-head"><h2>{step === 'checkout' ? 'Checkout' : step === 'done' ? 'Order confirmed' : 'Your cart'}</h2><button onClick={close} aria-label="Close cart">✕</button></div>

        {step === 'done' && order && (
          <div className="done">
            <p className="check">✓</p>
            <p>Thanks! Order <strong>{order.id}</strong> ({order.count} items, {formatMoney(order.total)}) is confirmed. A receipt would be sent to {order.email}.</p>
            <p className="muted">This is a demo: no payment was taken.</p>
            <button onClick={close}>Continue shopping</button>
          </div>
        )}

        {step === 'cart' && (cart.length === 0 ? <p className="notice">Your cart is empty.</p> : (
          <ul className="lines">
            {cart.map((i) => (
              <li key={i.id}>
                <img src={i.image} alt="" />
                <div>
                  <p>{i.title}</p>
                  <small>{formatMoney(Math.round(i.price * 100))}</small>
                  <div className="qty">
                    <button aria-label="Decrease quantity" onClick={() => setCart(setQty(cart, i.id, i.qty - 1))}>−</button>
                    <span>{i.qty}</span>
                    <button aria-label="Increase quantity" onClick={() => setCart(setQty(cart, i.id, i.qty + 1))}>+</button>
                    <button className="link" onClick={() => setCart(removeItem(cart, i.id))}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ))}

        {step === 'checkout' && (
          <form onSubmit={placeOrder} className="checkout">
            <input name="name" placeholder="Full name" required autoComplete="name" />
            <input name="email" type="email" placeholder="Email" required autoComplete="email" />
            <input name="address" placeholder="Shipping address" required autoComplete="street-address" />
            <p className="muted">Demo only. Never enter real card details.</p>
            <button disabled={busy}>{busy ? 'Processing…' : `Pay ${formatMoney(totals.total)}`}</button>
            <button type="button" className="link" onClick={() => setStep('cart')} disabled={busy}>Back to cart</button>
          </form>
        )}

        {step !== 'done' && cart.length > 0 && (
          <div className="totals">
            <p><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></p>
            <p><span>Shipping</span><span>{totals.shipping ? formatMoney(totals.shipping) : 'Free'}</span></p>
            <p><span>Tax</span><span>{formatMoney(totals.tax)}</span></p>
            <p className="grand"><span>Total</span><span>{formatMoney(totals.total)}</span></p>
            {step === 'cart' && <button onClick={() => setStep('checkout')}>Checkout</button>}
          </div>
        )}
      </aside>
    </>
  );
}
