import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function DashboardPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/posts/user/my').then(r => setPosts(r.data)).finally(() => setLoading(false));
  }, []);

  const deletePost = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    await axios.delete(`/posts/${id}`);
    setPosts(prev => prev.filter(p => p._id !== id));
  };

  const published = posts.filter(p => p.status === 'published');
  const drafts = posts.filter(p => p.status === 'draft');

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Posts</h1>
            <p style={s.sub}>{published.length} published · {drafts.length} drafts</p>
          </div>
          <Link to="/editor" style={s.newBtn}>+ New Post</Link>
        </div>

        {loading ? <div style={s.loading}>Loading…</div> : (
          <>
            {posts.length === 0 && (
              <div style={s.empty}>
                <p>You haven't written anything yet.</p>
                <Link to="/editor" style={s.newBtn}>Write your first post →</Link>
              </div>
            )}
            <div style={s.list}>
              {posts.map(post => (
                <div key={post._id} style={s.row}>
                  <div style={s.rowMain}>
                    <div style={s.rowMeta}>
                      <span style={{ ...s.badge, ...(post.status === 'published' ? s.badgePub : s.badgeDraft) }}>{post.status}</span>
                      {post.aiGenerated && <span style={s.aiBadge}>✦ AI</span>}
                      <span style={s.rowDate}>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={s.rowTitle}>{post.title}</div>
                    <div style={s.rowStats}>{post.readTime} min · {post.views} views · {post.likes?.length || 0} likes</div>
                  </div>
                  <div style={s.rowActions}>
                    {post.status === 'published' && (
                      <Link to={`/post/${post.slug}`} style={s.actionBtn}>View</Link>
                    )}
                    <button style={s.actionBtn} onClick={() => navigate(`/editor/${post._id}`)}>Edit</button>
                    <button style={{ ...s.actionBtn, ...s.deletBtn }} onClick={() => deletePost(post._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#fafaf7' },
  container: { maxWidth: 900, margin: '0 auto', padding: '40px 24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 },
  title: { fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 900, color: '#1a1a16', marginBottom: 4 },
  sub: { color: '#6b6b5a', fontSize: 14 },
  newBtn: { padding: '10px 20px', background: '#2d6a4f', color: '#fff', borderRadius: 8, fontWeight: 600, fontSize: 14, border: 'none', display: 'inline-block' },
  loading: { textAlign: 'center', padding: 48, color: '#6b6b5a' },
  empty: { textAlign: 'center', padding: '64px 0', color: '#6b6b5a', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 },
  list: { display: 'flex', flexDirection: 'column', gap: 2 },
  row: { background: '#fff', border: '1px solid #e8e8e0', borderRadius: 10, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 },
  rowMain: { flex: 1, minWidth: 0 },
  rowMeta: { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 },
  badge: { padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'uppercase' },
  badgePub: { background: '#f0f7f4', color: '#2d6a4f' },
  badgeDraft: { background: '#fef3c7', color: '#92400e' },
  aiBadge: { background: '#f5f3ff', color: '#7c3aed', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  rowDate: { color: '#6b6b5a', fontSize: 12 },
  rowTitle: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 17, color: '#1a1a16', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  rowStats: { color: '#6b6b5a', fontSize: 12 },
  rowActions: { display: 'flex', gap: 8, flexShrink: 0 },
  actionBtn: { padding: '7px 14px', border: '1px solid #e8e8e0', borderRadius: 7, background: '#fff', fontSize: 13, color: '#1a1a16' },
  deletBtn: { color: '#b5451b', borderColor: '#fde8e0', background: '#fff8f6' },
};
