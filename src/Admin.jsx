import { useState } from 'react';
import { Shirt, money, readImage } from './ui';
const blank = { name: '', price: '', color: 'White', text: '', image: '', category: 'Everyday', featured: true };

export default function Admin({ data, reload }) {
  const [key, setKey] = useState(''), [form, setForm] = useState(blank), [msg, setMsg] = useState('');
  const call = async (method, url, body) => {
    const res = await fetch(`/api/admin/${url}`, { method, headers: { 'Content-Type': 'application/json', 'x-admin-key': key }, body: body && JSON.stringify(body) });
    const out = await res.json().catch(() => ({ error: 'Request failed.' }));
    setMsg(res.ok ? 'Saved.' : out.error);
    if (res.ok) await reload();
    return res.ok;
  };
  const field = k => ({ value: form[k], onChange: e => setForm({ ...form, [k]: e.target.value }) });
  return <><h1>Admin dashboard</h1>
    <label>Admin key<input type="password" value={key} onChange={e => setKey(e.target.value)} /></label>
    <p role="status">{msg}</p>
    <h2>Homepage shows</h2>
    <div className="pills">{[['selected', 'My selected designs (3D)'], ['trending', 'Top trending']].map(([v, label]) =>
      <button key={v} aria-pressed={data.settings.mode === v} onClick={() => call('PUT', 'mode', { mode: v })}>{label}</button>)}</div>
    <h2>Add a design</h2>
    <form className="buy" onSubmit={async e => { e.preventDefault(); const el = e.target; if (await call('POST', 'products', form)) { setForm(blank); el.reset(); } }}>
      <label>Name<input required {...field('name')} /></label>
      <label>Price (S$)<input required type="number" min="1" step="0.01" {...field('price')} /></label>
      <label>Shirt colour<select {...field('color')}>{Object.keys(data.COLORS).map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Category<select {...field('category')}>{['Everyday', 'Teams', 'Events', 'Work'].map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Printed text<input maxLength="14" {...field('text')} /></label>
      <label>Print artwork<input type="file" accept="image/png,image/jpeg" onChange={e => readImage(e.target.files[0], image => setForm(f => ({ ...f, image })))} /></label>
      <label><input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Show in 3D showcase</label>
      <Shirt fill={data.COLORS[form.color]} text={form.text} image={form.image} />
      <button className="primary">Add design</button>
    </form>
    <h2>Designs</h2>
    <div className="grid">{data.products.map(p => <article key={p.id}>
      <Shirt fill={data.COLORS[p.color]} text={p.text} image={p.image} /><h3>{p.name}</h3><p>{money(p.price)}</p>
      <label><input type="checkbox" checked={p.featured} onChange={e => call('PATCH', `products/${p.id}`, { featured: e.target.checked })} /> In 3D showcase</label>
      <button onClick={() => confirm(`Delete ${p.name}?`) && call('DELETE', `products/${p.id}`)}>Delete</button>
    </article>)}</div>
  </>;
}
