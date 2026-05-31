import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.username, form.email, form.password);
      navigate('/dashboard');
    } catch (err) { setError(err.response?.data?.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <Link to="/" style={s.back}>← Back to Inkwell AI</Link>
        <h1 style={s.title}>{mode === 'login' ? 'Welcome back' : 'Start writing'}</h1>
        <p style={s.sub}>{mode === 'login' ? 'Sign in to your account' : 'Create your author account'}</p>

        <div style={s.tabs}>
          {['login', 'register'].map(m => (
            <button key={m} style={{ ...s.tab, ...(mode === m ? s.tabOn : {}) }} onClick={() => setMode(m)}>
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handle} style={s.form}>
          {mode === 'register' && <input style={s.input} placeholder="Username" value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} required />}
          <input style={s.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input style={s.input} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          {error && <p style={s.error}>{error}</p>}
          <button style={s.btn} type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, background: '#fff', border: '1px solid #e8e8e0', borderRadius: 16, padding: 40 },
  back: { color: '#6b6b5a', fontSize: 13, display: 'block', marginBottom: 24 },
  title: { fontSize: 32, fontWeight: 700, marginBottom: 6, color: '#1a1a16' },
  sub: { color: '#6b6b5a', fontSize: 14, marginBottom: 28 },
  tabs: { display: 'flex', background: '#f3f3ee', borderRadius: 8, padding: 3, marginBottom: 24 },
  tab: { flex: 1, padding: '9px 0', border: 'none', background: 'transparent', color: '#6b6b5a', borderRadius: 6, fontWeight: 600, fontSize: 13 },
  tabOn: { background: '#fff', color: '#1a1a16', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: '12px 14px', border: '1px solid #e8e8e0', borderRadius: 8, fontSize: 14, color: '#1a1a16', outline: 'none', background: '#fafaf7' },
  error: { color: '#b5451b', fontSize: 13 },
  btn: { padding: '13px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15, marginTop: 4 },
};
