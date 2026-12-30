// All data access lives here, so admin, web and a future POS share it.
import fs from 'fs';
export const COLORS = { White: '#f7f7f5', Black: '#1c1c1e', Cobalt: '#2447c6', Forest: '#1f5c43', Tomato: '#d8432f' };
export const SIZES = ['S', 'M', 'L', 'XL'];
export const CUSTOM_PRICE = 2500; // cents
fs.mkdirSync('data/uploads', { recursive: true });
fs.mkdirSync('data/artwork', { recursive: true });

const seed = [['Your name', 'White', 'YOUR NAME'], ['Team', 'Cobalt', 'TEAM 07'], ['Fun run', 'Tomato', 'FUN RUN'], ['Crew', 'Black', 'CREW'], ['Book club', 'Forest', 'BOOK CLUB']]
  .map(([name, color, text], i) => ({ id: `p${i}`, name, color, text, image: '', price: 2000, featured: true, category: ['Everyday', 'Teams', 'Events', 'Work', 'Everyday'][i] }));
const db = fs.existsSync('data/db.json') ? JSON.parse(fs.readFileSync('data/db.json'))
  : { products: seed, settings: { mode: 'selected' }, stock: {}, orders: [] };
for (const c in COLORS) for (const s of SIZES) db.stock[`${c}-${s}`] ??= 20;
const save = () => fs.writeFileSync('data/db.json', JSON.stringify(db, null, 2));
save();

function saveImage(dataUrl, dir) {
  const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!m) throw new Error('Image must be a PNG or JPG.');
  const file = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${m[1]}`;
  fs.writeFileSync(`data/${dir}/${file}`, Buffer.from(m[2], 'base64'));
  return file;
}

export function catalog() {
  const sold = {};
  db.orders.forEach(o => o.lines.forEach(l => { if (l.productId) sold[l.productId] = (sold[l.productId] || 0) + l.qty; }));
  const trending = [...db.products].sort((a, b) => (sold[b.id] || 0) - (sold[a.id] || 0)).map(p => p.id);
  return { products: db.products, settings: db.settings, stock: db.stock, trending, COLORS, SIZES, CUSTOM_PRICE };
}

export function addProduct(b) {
  const name = String(b.name || '').trim().slice(0, 40), price = Math.round(Number(b.price) * 100);
  if (!name || !(price > 0) || !Object.hasOwn(COLORS, b.color)) throw new Error('Enter a name, price and colour.');
  db.products.push({ id: `p${Date.now()}`, name, price, color: b.color, text: String(b.text || '').slice(0, 14),
    image: b.image ? `/uploads/${saveImage(b.image, 'uploads')}` : '', featured: !!b.featured,
    category: ['Everyday', 'Teams', 'Events', 'Work'].includes(b.category) ? b.category : 'Everyday' });
  save();
}
export function setFeatured(id, value) { const p = db.products.find(x => x.id === id); if (p) p.featured = !!value; save(); }
export function removeProduct(id) { db.products = db.products.filter(p => p.id !== id); save(); }
export function setMode(mode) { if (!['selected', 'trending'].includes(mode)) throw new Error('Unknown mode.'); db.settings.mode = mode; save(); }

export function createOrder(items, customer, channel = 'web') {
  if (!Array.isArray(items) || !items.length || items.length > 20) throw new Error('Your bag is empty or too large.');
  const need = {};
  const lines = items.map(i => {
    const p = db.products.find(x => x.id === i?.productId);
    if ((!p && !i?.custom) || !SIZES.includes(i.size) || !Object.hasOwn(COLORS, i.color)) throw new Error('An item is no longer available.');
    if (!Number.isInteger(i.qty) || i.qty < 1 || i.qty > 20) throw new Error('Quantity must be 1 to 20.');
    const color = p ? p.color : i.color, sku = `${color}-${i.size}`;
    need[sku] = (need[sku] || 0) + i.qty;
    return { productId: p?.id, sku, qty: i.qty, price: p ? p.price : CUSTOM_PRICE, stickers: p ? [] : (i.stickers || []).slice(0, 6) };
  });
  for (const sku in need) if (db.stock[sku] < need[sku]) throw new Error(`Only ${db.stock[sku]} left of ${sku}.`);
  for (const l of lines) l.stickers = l.stickers.map(s => ({ x: +s.x, y: +s.y, size: +s.size,
    ...(s.image ? { file: saveImage(s.image, 'artwork') } : { emoji: String(s.emoji).slice(0, 8) }) }));
  for (const sku in need) db.stock[sku] -= need[sku];
  const order = { id: `ORD-${Date.now()}`, channel, customer, lines, status: 'awaiting payment', total: lines.reduce((t, l) => t + l.price * l.qty, 0) };
  db.orders.push(order); save();
  return order;
}
export function subscribe(email) {
  if (!/^\S+@\S+\.\S+$/.test(email || '') || email.length > 120) throw new Error('Enter a valid email.');
  db.subscribers ??= [];
  if (!db.subscribers.includes(email)) db.subscribers.push(email);
  save();
}
export const getOrders = () => db.orders;
export function setStock(sku, qty) {
  if (!Object.hasOwn(db.stock, sku) || !Number.isInteger(qty) || qty < 0) throw new Error('Invalid stock value.');
  db.stock[sku] = qty; save();
}
