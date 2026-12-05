import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { toast, err } from '../api';
import { useAuth } from '../auth';

export default function Shop() {
  const [products, setP] = useState([]), [wish, setW] = useState([]), [cat, setCat] = useState('All'), [sizes, setS] = useState({});
  const { user } = useAuth(), nav = useNavigate();
  useEffect(() => {
    api.get('/products').then(r => setP(r.data));
    if (user) api.get('/wishlist').then(r => setW(r.data.map(p => p._id)));
  }, [user]);
  const blocked = () => { if (!user) { toast('Pehle login karein'); nav('/login'); return true; } };
  const heart = async id => { if (blocked()) return; try { setW((await api.post('/wishlist/' + id)).data); } catch (e) { err(e); } };
  const add = async p => { if (blocked()) return; try { await api.post('/cart', { product: p._id, size: sizes[p._id] || p.sizes[0] }); toast('Cart mein add ho gaya'); } catch (e) { err(e); } };
  const cats = ['All', ...new Set(products.map(p => p.category))];
  return (
    <main>
      <section className="hero">
        <h1>Dress like<br />you mean it.</h1>
        <p>Clean cuts, soft fabrics, delivered to your door.</p>
        <a href="#shop" className="btn">Shop the collection</a>
      </section>
      <section id="shop" className="wrap">
        <div className="chips">{cats.map(c => <button key={c} className={'chip ' + (cat === c ? 'on' : '')} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div className="grid">
          {products.filter(p => cat === 'All' || p.category === cat).map(p => (
            <article key={p._id} className="prod">
              <div className="imgbox">
                <img src={p.image} alt={p.name} loading="lazy" />
                <button className={'heart ' + (wish.includes(p._id) ? 'on' : '')} onClick={() => heart(p._id)} aria-label="Wishlist">♥</button>
              </div>
              <h3>{p.name}</h3>
              <p className="price">Rs. {p.price.toLocaleString()}</p>
              <div className="row">
                <select value={sizes[p._id] || p.sizes[0]} onChange={e => setS({ ...sizes, [p._id]: e.target.value })}>{p.sizes.map(s => <option key={s}>{s}</option>)}</select>
                <button className="btn" onClick={() => add(p)}>Add to cart</button>
              </div>
            </article>
          ))}
        </div>
        {!products.length && <p className="empty">Abhi koi product nahi. Admin panel se product add karein.</p>}
      </section>
    </main>
  );
}
