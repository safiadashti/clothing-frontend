import { useEffect, useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import api from './api';
import { AuthCtx, useAuth } from './auth';
import Shop from './pages/Shop';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';

function Nav() {
  const { user, logout } = useAuth(), nav = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="logo">threadly</Link>
      <nav>
        {user ? <>
          <Link to={user.role === 'admin' ? '/admin' : '/dashboard'}>{user.role === 'admin' ? 'Admin panel' : 'My dashboard'}</Link>
          <img className="av sm" src={user.avatar || 'https://api.dicebear.com/9.x/adventurer/svg?seed=Admin'} alt="" />
          <button className="btn ghost" onClick={() => { logout(); nav('/'); }}>Log out</button>
        </> : <>
          <Link to="/login">Log in</Link>
          <Link className="btn" to="/signup">Sign up</Link>
          <Link to="/admin/login" className="mini">Admin</Link>
        </>}
      </nav>
    </header>
  );
}

export default function App() {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api.get('/auth/me').then(r => setUser(r.data)).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);
  const login = d => { localStorage.setItem('token', d.token); setUser(d.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  if (!ready) return <div className="loader">Loading…</div>;
  return (
    <AuthCtx.Provider value={{ user, setUser, login, logout }}>
      <Nav />
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="/admin/login" element={<Auth mode="admin" />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/admin/login" />} />
      </Routes>
    </AuthCtx.Provider>
  );
}
