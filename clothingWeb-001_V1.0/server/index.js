import express from 'express';
import path from 'path';
import * as store from './store.js';

const app = express();
app.use(express.json({ limit: '8mb' }));
app.use('/uploads', express.static('data/uploads'));
const run = fn => (req, res) => { try { res.json(fn(req) ?? { ok: true }); } catch (e) { res.status(400).json({ error: e.message }); } };

app.get('/api/catalog', run(() => store.catalog()));
app.post('/api/orders', run(({ body }) => {
  const name = String(body.name || '').trim().slice(0, 80), email = String(body.email || '').slice(0, 120);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter your name and a valid email.');
  const { id, total } = store.createOrder(body.items, { name, email });
  return { id, total };
}));

app.post('/api/subscribe', run(({ body }) => store.subscribe(body.email)));

const admin = express.Router();
admin.use((req, res, next) => process.env.ADMIN_KEY && req.get('x-admin-key') === process.env.ADMIN_KEY
  ? next() : res.status(401).json({ error: 'Wrong admin key, or ADMIN_KEY is not set on the server.' }));
admin.get('/orders', run(() => store.getOrders()));
admin.post('/products', run(r => store.addProduct(r.body)));
admin.patch('/products/:id', run(r => store.setFeatured(r.params.id, r.body.featured)));
admin.delete('/products/:id', run(r => store.removeProduct(r.params.id)));
admin.put('/mode', run(r => store.setMode(r.body.mode)));
admin.put('/stock/:sku', run(r => store.setStock(r.params.sku, r.body.qty)));
app.use('/api/admin', admin);

app.use(express.static('dist'));
app.get('*', (req, res) => res.sendFile(path.resolve('dist/index.html')));
app.listen(process.env.PORT || 3000, () => console.log('API on http://localhost:3000'));
