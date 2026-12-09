import { useEffect, useMemo, useState } from 'react';
import { fetchProducts } from './api.js';
import { addItem, itemCount, formatMoney, sanitizeCart } from './cart.js';
import CartDrawer from './CartDrawer.jsx';

const KEY = 'datheon.cart.v1';
const loadCart = () => { try { return sanitizeCart(JSON.parse(localStorage.getItem(KEY))); } catch { return []; } };

const Stars = ({ rate, count }) => (
  <span className="stars" aria-label={`${rate} out of 5 from ${count} reviews`}>
    {'★'.repeat(Math.round(rate))}{'☆'.repeat(5 - Math.round(rate))} <small>({count})</small>
  </span>
);

export default function App() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [cart, setCart] = useState(loadCart);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    setStatus('loading');
    fetchProducts(ctl.signal)
      .then((data) => { setProducts(data); setStatus('ready'); })
      .catch((e) => { if (e.name !== 'AbortError') setStatus('error'); });
    return () => ctl.abort();
  }, [attempt]);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* ignore */ } }, [cart]);

  const categories = useMemo(() => ['all', ...new Set(products.map((p) => p.category))], [products]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => (category === 'all' || p.category === category) && (!q || p.title.toLowerCase().includes(q)));
  }, [products, query, category]);

  return (
    <>
      <header className="bar">
        <h1>Datheon Store</h1>
        <input type="search" placeholder="Search products…" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Open cart, ${itemCount(cart)} items`}>
          🛒 <span className="badge">{itemCount(cart)}</span>
        </button>
      </header>

      <nav className="chips" aria-label="Categories">
        {categories.map((c) => (
          <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </nav>

      <main>
        {status === 'loading' && <div className="grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="card skeleton" />)}</div>}
        {status === 'error' && (
          <div className="notice" role="alert">Couldn’t load products. <button onClick={() => setAttempt((n) => n + 1)}>Retry</button></div>
        )}
        {status === 'ready' && (visible.length === 0 ? <p className="notice">No products match your search.</p> : (
          <div className="grid">
            {visible.map((p) => (
              <article className="card" key={p.id}>
                <img src={p.image} alt={p.title} loading="lazy" />
                <span className="cat">{p.category}</span>
                <h2>{p.title}</h2>
                <Stars rate={p.rating.rate} count={p.rating.count} />
                <div className="row">
                  <strong>{formatMoney(Math.round(p.price * 100))}</strong>
                  <button onClick={() => { setCart((c) => addItem(c, p)); setOpen(true); }}>Add to cart</button>
                </div>
              </article>
            ))}
          </div>
        ))}
      </main>

      <CartDrawer open={open} onClose={() => setOpen(false)} cart={cart} setCart={setCart} />
    </>
  );
}
