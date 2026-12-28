import { useState } from 'react';
import { Shirt, Pills, money, readImage } from './ui';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function Custom({ data, add }) {
  const [color, setColor] = useState(() => { const c = new URLSearchParams(location.search).get('color'); return data.COLORS[c] ? c : 'White'; }), [size, setSize] = useState('');
  const [stickers, setStickers] = useState([]), [active, setActive] = useState(null);
  const put = s => { if (stickers.length >= 6) return; const id = Date.now(); setStickers([...stickers, { id, x: 150, y: 150, size: 48, ...s }]); setActive(id); };
  const edit = (id, change) => setStickers(list => list.map(s => s.id === id ? { ...s, ...change } : s));
  const move = e => {
    if (!active || !e.buttons) return;
    const r = e.currentTarget.getBoundingClientRect();
    edit(active, { x: clamp((e.clientX - r.left) / r.width * 300, 100, 200), y: clamp((e.clientY - r.top) / r.height * 320, 90, 270) });
  };
  const current = stickers.find(s => s.id === active);
  return <><h1>Sticker studio</h1><div className="showcase">
    <Shirt fill={data.COLORS[color]} onPointerMove={move} style={{ touchAction: 'none' }}>
      {stickers.map(s => <g key={s.id} onPointerDown={e => { e.target.releasePointerCapture(e.pointerId); setActive(s.id); }} style={{ cursor: 'move' }}>
        {s.image ? <image href={s.image} x={s.x - s.size / 2} y={s.y - s.size / 2} width={s.size} height={s.size} />
          : <text x={s.x} y={s.y} fontSize={s.size} textAnchor="middle" dominantBaseline="central">{s.emoji}</text>}
      </g>)}
    </Shirt>
    <div className="buy">
      <p>Add up to 6 stickers, then drag them into place.</p>
      <div className="pills">{['⭐', '🔥', '❤️', '⚡', '🌈', '🐱', '🎸', '🌸'].map(x => <button key={x} onClick={() => put({ emoji: x })}>{x}</button>)}</div>
      <label>Your own sticker (PNG or JPG)<input type="file" accept="image/png,image/jpeg" onChange={e => { readImage(e.target.files[0], image => put({ image })); e.target.value = ''; }} /></label>
      {current && <><label>Sticker size<input type="range" min="24" max="100" value={current.size} onChange={e => edit(active, { size: +e.target.value })} /></label>
        <button onClick={() => { setStickers(stickers.filter(s => s.id !== active)); setActive(null); }}>Remove sticker</button></>}
      <Pills values={Object.keys(data.COLORS)} value={color} onChange={c => { setColor(c); setSize(''); }} />
      <Pills values={data.SIZES} value={size} onChange={setSize} disabled={s => !data.stock[`${color}-${s}`]} />
      <button className="primary" disabled={!size || !stickers.length}
        onClick={() => add({ custom: true, name: 'Sticker tee', color, size, stickers, price: data.CUSTOM_PRICE })}>Add to bag, {money(data.CUSTOM_PRICE)}</button>
    </div>
  </div></>;
}
