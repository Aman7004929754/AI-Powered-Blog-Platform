import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={s.nav}>
      <div style={s.inner}>
        <Link to="/" style={s.brand}>
          <span style={s.brandIcon}>✦</span>
          <span style={s.brandName}>Inkwell AI</span>
        </Link>
        <div style={s.links}>
          {user ? (
            <>
              <Link to="/dashboard" style={s.link}>My Posts</Link>
              <Link to="/editor" style={s.btnPrimary}>+ New Post</Link>
              <button onClick={handleLogout} style={s.btnGhost}>Sign Out</button>
            </>
          ) : (
            <Link to="/auth" style={s.btnPrimary}>Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

const s = {
  nav: { borderBottom: '1px solid #e8e8e0', background: '#fafaf7', position: 'sticky', top: 0, zIndex: 100 },
  inner: { maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  brand: { display: 'flex', alignItems: 'center', gap: 8 },
  brandIcon: { color: '#2d6a4f', fontSize: 20 },
  brandName: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 22, color: '#1a1a16', letterSpacing: '-0.5px' },
  links: { display: 'flex', alignItems: 'center', gap: 16 },
  link: { color: '#6b6b5a', fontSize: 14, fontWeight: 500 },
  btnPrimary: { padding: '8px 18px', background: '#2d6a4f', color: '#fff', borderRadius: 8, fontSize: 14, fontWeight: 600, border: 'none', display: 'inline-flex', alignItems: 'center' },
  btnGhost: { padding: '8px 14px', background: 'none', border: '1px solid #e8e8e0', color: '#6b6b5a', borderRadius: 8, fontSize: 14 },
};
