import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { avatars, toast, err } from '../api';
import { useAuth } from '../auth';

export default function Auth({ mode }) {
  const [f, setF] = useState({ name: '', email: '', password: '', avatar: avatars[0] });
  const nav = useNavigate(), { login } = useAuth();
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    try {
      const { data } = await api.post(mode === 'signup' ? '/auth/signup' : '/auth/login', { ...f, admin: mode === 'admin' });
      login(data); toast('Welcome, ' + data.user.name);
      nav(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (e) { err(e); }
  };
  const title = { signup: 'Create your account', login: 'Welcome back', admin: 'Admin login' }[mode];
  return (
    <div className="auth">
      <form className="card form" onSubmit={submit}>
        <h2>{title}</h2>
        {mode === 'signup' && <>
          <input placeholder="Full name" value={f.name} onChange={set('name')} required />
          <p className="lbl">Pick your avatar</p>
          <div className="avs">{avatars.map(a => <img key={a} src={a} alt="" className={'av ' + (f.avatar === a ? 'on' : '')} onClick={() => setF({ ...f, avatar: a })} />)}</div>
        </>}
        <input type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
        <input type="password" placeholder="Password" value={f.password} onChange={set('password')} required />
        <button className="btn full">{mode === 'signup' ? 'Sign up' : 'Log in'}</button>
        {mode === 'login' && <p className="sub">Naya hai? <Link to="/signup">Sign up</Link></p>}
        {mode === 'signup' && <p className="sub">Account hai? <Link to="/login">Log in</Link></p>}
      </form>
    </div>
  );
}
