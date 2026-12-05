import { useEffect, useState } from 'react';
import api, { avatars, toast, err } from '../api';
import { useAuth } from '../auth';

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState('cart'), [cart, setCart] = useState([]), [wish, setWish] = useState([]), [orders, setOrders] = useState([]), [form, setForm] = useState({ address: '', phone: '' });
  const load = () => {
    api.get('/cart').then(r => setCart(r.data.filter(c => c.product)));
    api.get('/wishlist').then(r => setWish(r.data));
    api.get('/orders/my').then(r => setOrders(r.data));
  };
  useEffect(load, []);
  const act = async (fn, msg) => { try { await fn(); msg && toast(msg); load(); } catch (e) { err(e); } };
  const total = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const order = e => { e.preventDefault(); act(async () => { await api.post('/orders', form); setTab('orders'); }, 'Order place ho gaya'); };
  const setAv = async a => { try { setUser((await api.put('/auth/avatar', { avatar: a })).data); toast('Avatar update ho gaya'); } catch (e) { err(e); } };
  const tabs = [['cart', 'Cart', cart.length], ['wish', 'Wishlist', wish.length], ['orders', 'Orders', orders.length], ['profile', 'Profile']];
  return (
    <main className="wrap dash">
      <aside className="card side">
        <img className="av lg" src={user.avatar} alt="" />
        <h3>{user.name}</h3><p className="sub">{user.email}</p>
        {tabs.map(([k, l, n]) => <button key={k} className={'tab ' + (tab === k ? 'on' : '')} onClick={() => setTab(k)}>{l}{n !== undefined && <b>{n}</b>}</button>)}
      </aside>
      <section className="panel">
        {tab === 'cart' && <>
          <h2>Your cart</h2>
          {!cart.length && <p className="empty">Cart khali hai. Shop se kuch pasand karein.</p>}
          {cart.map(c => (
            <div key={c._id} className="item card">
              <img src={c.product.image} alt="" />
              <div><h4>{c.product.name}</h4><p className="sub">Size {c.size} · Rs. {c.product.price.toLocaleString()}</p></div>
              <div className="qty"><button onClick={() => act(() => api.put('/cart/' + c._id, { qty: c.qty - 1 }))}>−</button><span>{c.qty}</span><button onClick={() => act(() => api.put('/cart/' + c._id, { qty: c.qty + 1 }))}>+</button></div>
            </div>
          ))}
          {!!cart.length && <form className="card form" onSubmit={order}>
            <h3>Delivery details · Total Rs. {total.toLocaleString()}</h3>
            <input placeholder="Full address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
            <input placeholder="Phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
            <button className="btn">Place order (Cash on delivery)</button>
          </form>}
        </>}
        {tab === 'wish' && <>
          <h2>Wishlist</h2>
          {!wish.length && <p className="empty">Koi item save nahi kiya.</p>}
          <div className="grid">{wish.map(p => (
            <article key={p._id} className="prod"><div className="imgbox"><img src={p.image} alt="" /></div><h3>{p.name}</h3><p className="price">Rs. {p.price.toLocaleString()}</p>
              <div className="row"><button className="btn" onClick={() => act(() => api.post('/cart', { product: p._id, size: p.sizes[0] }), 'Cart mein add ho gaya')}>Add to cart</button><button className="btn ghost" onClick={() => act(() => api.post('/wishlist/' + p._id))}>Remove</button></div></article>
          ))}</div>
        </>}
        {tab === 'orders' && <>
          <h2>My orders</h2>
          {!orders.length && <p className="empty">Abhi tak koi order nahi.</p>}
          {orders.map(o => (
            <div key={o._id} className="card order">
              <div className="between"><b>#{o._id.slice(-6)}</b><span className={'st ' + o.status}>{o.status}</span></div>
              {o.items.map((i, k) => <p key={k} className="sub">{i.qty} × {i.name} ({i.size})</p>)}
              <div className="between"><b>Rs. {o.total.toLocaleString()}</b>
                {['Pending', 'Processing'].includes(o.status) && <button className="btn ghost" onClick={() => act(() => api.put(`/orders/${o._id}/cancel`), 'Order cancel ho gaya')}>Cancel order</button>}</div>
            </div>
          ))}
        </>}
        {tab === 'profile' && <>
          <h2>Change avatar</h2>
          <div className="avs">{avatars.map(a => <img key={a} src={a} alt="" className={'av ' + (user.avatar === a ? 'on' : '')} onClick={() => setAv(a)} />)}</div>
        </>}
      </section>
    </main>
  );
}
