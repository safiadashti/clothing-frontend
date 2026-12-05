import axios from 'axios';
const api = axios.create({ baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api' });
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = 'Bearer ' + t; return c; });
export default api;
export const avatars = ['Felix', 'Aneka', 'Zoe', 'Leo', 'Mia', 'Omar', 'Sara', 'Kai'].map(s => `https://api.dicebear.com/9.x/adventurer/svg?seed=${s}`);
export const toast = m => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 2500); };
export const err = e => toast(e.response?.data?.message || 'Kuch ghalat hua');
