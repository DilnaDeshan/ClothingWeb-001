import { useState } from 'react';
export const money = c => `S$${(c / 100).toFixed(2)}`;
export const readImage = (file, done) => {
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type) || file.size > 1e6) return alert('Choose a PNG or JPG up to 1 MB.');
  const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(file);
};

export function Shirt({ fill, text, image, children, ...props }) {
  const ink = fill === '#f7f7f5' ? '#151413' : '#fff';
  return <svg className="shirt" viewBox="0 0 300 320" {...props}>
    <path fill={fill} stroke="#0002" d="M100 20Q150 55 200 20L285 65 255 135 225 122V300H75V122L45 135 15 65Z" />
    {image && <image href={image} x="95" y="85" width="110" height="110" />}
    <text x="150" y="225" textAnchor="middle" fill={ink} fontWeight="700" fontSize="20">{text}</text>
    {children}
  </svg>;
}

export function Pills({ values, value, onChange, disabled = () => false }) {
  return <div className="pills">{values.map(v =>
    <button type="button" key={v} aria-pressed={v === value} disabled={disabled(v)} onClick={() => onChange(v)}>{v}</button>)}</div>;
}

export function Buy({ product, data, add }) {
  const [size, setSize] = useState('');
  return <div className="buy">
    <h3>{product.name}</h3><p>{money(product.price)}</p>
    <Pills values={data.SIZES} value={size} onChange={setSize} disabled={s => !data.stock[`${product.color}-${s}`]} />
    <button className="primary" disabled={!size} onClick={() => add({ productId: product.id, name: product.name, color: product.color, size, price: product.price })}>
      {size ? 'Add to bag' : 'Choose a size'}</button>
  </div>;
}
