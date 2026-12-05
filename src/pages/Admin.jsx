import { useEffect, useState } from 'react';
import api, { toast, err } from '../api';

const STATUS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export default function Admin() {
  const [tab, setTab] = useState('orders'), [orders, setO] = useState([]), [users, setU] = useState([]), [products, setP] = useState([]);
  const [np, setNp] = useState({ name: '', price: '', image: '', category: '', description: '' });
  const load = () => { api.get('/admin/orders').then(r => setO(r.data)); api.get('/admin/users').then(r => setU(r.data)); api.get('/products').then(r => setP(r.data)); };
  useEffect(load, []);
  const run = async (fn, msg) => { try { await fn(); toast(msg); load(); } catch (e) { err(e); } };
  const revenue = orders.filter(o => o.status !== 'Cancelled').reduce((a, o) => a + o.total, 0);
  return (
    <main className="wrap">
      <h2>Admin dashboard</h2>
      <div className="stats">
        {[['Orders', orders.length], ['Customers', users.length], ['Products', products.length], ['Revenue', 'Rs. ' + revenue.toLocaleString()]].map(([l, v]) => <div key={l} className="card stat"><p className="sub">{l}</p><h3>{v}</h3></div>)}
      </div>
      <div className="chips">{['orders', 'products', 'users'].map(t => <button key={t} className={'chip ' + (tab === t ? 'on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'orders' && orders.map(o => (
        <div key={o._id} className="card order">
          <div className="between"><div className="who"><img className="av sm" src={o.user?.avatar} alt="" /><div><b>{o.user?.name || 'Deleted user'}</b><p className="sub">{o.user?.email}</p></div></div>
            <select value={o.status} onChange={e => run(() => api.put('/admin/orders/' + o._id, { status: e.target.value }), 'Status update ho gaya')}>{STATUS.map(s => <option key={s}>{s}</option>)}</select></div>
          {o.items.map((i, k) => <p key={k} className="sub">{i.qty} × {i.name} ({i.size})</p>)}
          <p className="sub">📍 {o.address} · 📞 {o.phone}</p>
          <b>Rs. {o.total.toLocaleString()}</b>
        </div>
      ))}
      {tab === 'orders' && !orders.length && <p className="empty">Abhi koi order nahi aya.</p>}
      {tab === 'products' && <>
        <form className="card form" onSubmit={e => { e.preventDefault(); run(async () => { await api.post('/admin/products', { ...np, price: +np.price }); setNp({ name: '', price: '', image: '', category: '', description: '' }); }, 'Product add ho gaya'); }}>
          <h3>Add product</h3>
          {['name', 'price', 'image', 'category', 'description'].map(k => <input key={k} placeholder={k === 'image' ? 'Image URL' : k} value={np[k]} onChange={e => setNp({ ...np, [k]: e.target.value })} required />)}
          <button className="btn">Add product</button>
        </form>
        {products.map(p => <div key={p._id} className="item card"><img src={p.image} alt="" /><div><h4>{p.name}</h4><p className="sub">Rs. {p.price}</p></div><button className="btn ghost" onClick={() => run(() => api.delete('/admin/products/' + p._id), 'Product delete ho gaya')}>Delete</button></div>)}
      </>}
      {tab === 'users' && users.map(u => <div key={u._id} className="item card"><img className="av sm" src={u.avatar} alt="" /><div><h4>{u.name}</h4><p className="sub">{u.email}</p></div></div>)}
    </main>
  );
}
