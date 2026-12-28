import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shirt, Buy, Pills } from './ui';

function Ring({ items, data, add }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const n = items.length, index = at % n;
  const go = i => { setPlaying(false); setAt((i + n) % n); };
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setAt(a => (a + 1) % n), 5000);
    return () => clearInterval(t);
  }, [playing, n]);
  return <section className="showcase">
    <div>
      <div className="stage">{items.map((p, i) => {
        const a = (i - index) / n * Math.PI * 2, d = (1 - Math.cos(a)) / 2;
        return <button key={p.id} className="ring-item" aria-label={p.name} onClick={() => go(i)}
          style={{ transform: `translate(-50%,-50%) translate(${Math.sin(a) * 75}%,${-d * 16}%) scale(${1 - d * .5})`,
            filter: `blur(${d * 5}px)`, opacity: 1 - d * .5, zIndex: Math.round(100 - d * 90) }}>
          <Shirt fill={data.COLORS[p.color]} text={p.text} image={p.image} /></button>;
      })}</div>
      <div className="controls">
        <button onClick={() => go(index - 1)} aria-label="Previous">←</button>
        <button onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        <button onClick={() => go(index + 1)} aria-label="Next">→</button>
      </div>
    </div>
    <Buy key={items[index].id} product={items[index]} data={data} add={add} />
  </section>;
}

const CATS = ['Everyday', 'Teams', 'Events', 'Work'];

export default function Home({ data, add }) {
  const [more, setMore] = useState(false), [cat, setCat] = useState('Everyday'), [note, setNote] = useState('');
  const { products, settings, trending, COLORS } = data;
  const picked = products.filter(p => p.featured);
  const useRing = settings.mode === 'selected' && picked.length > 0;
  const ranked = trending.map(id => products.find(p => p.id === id));
  const newest = [...products].reverse().slice(0, 8);
  const inCat = products.filter(p => (p.category || 'Everyday') === cat);
  const card = p => <article key={p.id} className="card">
    <div style={{ '--ink': COLORS[p.color] }} className="swatch"><Shirt fill={COLORS[p.color]} text={p.text} image={p.image} /></div>
    <Buy product={p} data={data} add={add} /></article>;
  const subscribe = async e => {
    e.preventDefault();
    const form = e.target;
    const res = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email.value }) }).catch(() => null);
    setNote(res?.ok ? 'You are on the list.' : 'Could not sign you up. Try again.');
    if (res?.ok) form.reset();
  };
  return <>
    <section className="hero bleed">
      <div><h1>Print your loud side.</h1><p>Ready-made designs, or stick your own together.</p>
        <a className="primary" href="#shop">Shop designs</a> <Link className="outline" to="/custom">Make your own</Link></div>
      <div className="pile" aria-hidden="true">
        <Shirt fill={COLORS.Tomato} text="HELLO!" /><Shirt fill={COLORS.White} text="⭐🔥🌈" /><Shirt fill={COLORS.Forest} text="WEEKEND" /></div>
    </section>
    <div className="marquee bleed" aria-hidden="true"><div>{'Your words on cotton ✱ Stickers welcome ✱ Tees for teams and events ✱ '.repeat(4)}</div></div>

    <section id="shop"><h2>{useRing ? 'Picked for you' : 'Trending now'}</h2>
      {useRing ? <Ring items={picked} data={data} add={add} /> : <div className="grid">{ranked.slice(0, 4).map(card)}</div>}</section>

    <section><h2>Fresh off the press</h2><div className="rail">{newest.map(card)}</div></section>

    <section><h2>Start with a colour</h2><div className="tiles">{Object.entries(COLORS).map(([name, hex]) =>
      <Link key={name} to={`/custom?color=${name}`} style={{ background: hex, color: name === 'White' ? '#151413' : '#fff' }}>{name}</Link>)}</div></section>

    <section><h2>What is it for?</h2><Pills values={CATS} value={cat} onChange={setCat} />
      <div className="rail">{inCat.length ? inCat.map(card) : <p>No designs here yet. <Link to="/custom">Make one.</Link></p>}</div></section>

    <section className="band bleed"><h2>Stick it. Drag it. Wear it.</h2>
      <ol><li>Pick a shirt colour</li><li>Add stickers or your own art</li><li>Choose a size and order</li></ol>
      <Link className="primary" to="/custom">Open the sticker studio</Link></section>

    <button className="more" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Show more'}</button>
    {more && <div className="grid">{products.map(card)}</div>}

    <section className="signup"><h2>Hear about new drops</h2>
      <form onSubmit={subscribe}><label>Email<input name="email" type="email" required /></label><button className="primary">Sign up</button></form>
      <p role="status">{note}</p></section>
    <footer className="bleed"><strong>YourBrand</strong><Link to="/">Shop</Link><Link to="/custom">Sticker studio</Link></footer>
  </>;
}
