import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Home from './Home';
import Custom from './Custom';
import Admin from './Admin';
import { money } from './ui';
import './styles.css';

function App() {
  const [data, setData] = useState(null), [bag, setBag] = useState([]), [open, setOpen] = useState(false), [msg, setMsg] = useState('');
  const reload = () => fetch('/api/catalog').then(r => r.json()).then(setData).catch(() => setMsg('Could not load the shop.'));
  useEffect(() => { reload(); }, []);
  if (!data) return <p>{msg || 'Loading…'}</p>;
  const add = item => { setBag(b => [...b, { ...item, qty: 1 }]); setOpen(true); setMsg(''); };
  const order = async e => {
    e.preventDefault();
    const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(e.target)), items: bag }) });
    const out = await res.json().catch(() => ({ error: 'Order failed. Your artwork may be too large.' }));
    if (!res.ok) return setMsg(out.error);
    setBag([]); setMsg(`Order ${out.id} received. Total ${money(out.total)}.`); reload();
  };
  return <BrowserRouter>
    <header><strong>YourBrand</strong><nav><NavLink to="/">Shop</NavLink><NavLink to="/custom">Sticker studio</NavLink><NavLink to="/admin">Admin</NavLink></nav>
      <button onClick={() => setOpen(!open)}>Bag ({bag.length})</button></header>
    {open && <aside className="bag">
      {bag.map((l, i) => <p key={i}>{l.name}, {l.color}, {l.size}, {money(l.price)} <button onClick={() => setBag(bag.filter((_, j) => j !== i))}>Remove</button></p>)}
      {bag.length > 0 && <form onSubmit={order}><label>Name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label><button className="primary">Place order</button></form>}
      <p role="status">{msg || (!bag.length && 'Your bag is empty.')}</p>
    </aside>}
    <main><Routes>
      <Route path="/" element={<Home data={data} add={add} />} />
      <Route path="/custom" element={<Custom data={data} add={add} />} />
      <Route path="/admin" element={<Admin data={data} reload={reload} />} />
    </Routes></main>
  </BrowserRouter>;
}
createRoot(document.getElementById('root')).render(<App />);
