import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function PostCard({ post }) {
  return (
    <Link to={`/post/${post.slug}`} style={s.card}>
      {post.coverImage && <img src={post.coverImage} alt={post.title} style={s.cardImg} />}
      <div style={s.cardBody}>
        <div style={s.meta}>
          <span style={s.category}>{post.category}</span>
          {post.aiGenerated && <span style={s.aiBadge}>✦ AI-assisted</span>}
        </div>
        <h2 style={s.cardTitle}>{post.title}</h2>
        <p style={s.excerpt}>{post.excerpt}</p>
        <div style={s.footer}>
          <span style={s.author}>by {post.author?.username}</span>
          <span style={s.readTime}>{post.readTime} min read · {post.views} views</span>
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = async (q = '', p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 9 };
      if (q) params.search = q;
      const res = await axios.get('/posts', { params });
      setPosts(res.data.posts);
      setTotalPages(res.data.pages);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPosts(search, 1);
  };

  return (
    <div style={s.page}>
      <div style={s.hero}>
        <h1 style={s.heroTitle}>Stories, ideas,<br /><em>and AI magic.</em></h1>
        <p style={s.heroSub}>A blog platform where human creativity meets AI assistance.</p>
        <form onSubmit={handleSearch} style={s.searchForm}>
          <input style={s.searchInput} placeholder="Search posts..." value={search}
            onChange={e => setSearch(e.target.value)} />
          <button style={s.searchBtn} type="submit">Search</button>
        </form>
      </div>

      <div style={s.container}>
        {loading ? (
          <div style={s.loading}>Loading posts…</div>
        ) : posts.length === 0 ? (
          <div style={s.loading}>No posts found.</div>
        ) : (
          <div style={s.grid}>
            {posts.map(p => <PostCard key={p._id} post={p} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div style={s.pagination}>
            <button style={s.pageBtn} disabled={page === 1} onClick={() => { setPage(p => p - 1); fetchPosts(search, page - 1); }}>← Prev</button>
            <span style={s.pageInfo}>Page {page} of {totalPages}</span>
            <button style={s.pageBtn} disabled={page === totalPages} onClick={() => { setPage(p => p + 1); fetchPosts(search, page + 1); }}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh' },
  hero: { background: 'linear-gradient(180deg, #f0f7f4 0%, #fafaf7 100%)', padding: '72px 24px 56px', textAlign: 'center', borderBottom: '1px solid #e8e8e0' },
  heroTitle: { fontFamily: "'Playfair Display', serif", fontSize: 56, fontWeight: 900, color: '#1a1a16', lineHeight: 1.15, marginBottom: 16 },
  heroSub: { color: '#6b6b5a', fontSize: 18, marginBottom: 32 },
  searchForm: { display: 'flex', maxWidth: 480, margin: '0 auto', gap: 0 },
  searchInput: { flex: 1, padding: '13px 18px', border: '1px solid #e8e8e0', borderRight: 'none', borderRadius: '8px 0 0 8px', fontSize: 14, outline: 'none', background: '#fff' },
  searchBtn: { padding: '13px 24px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: '0 8px 8px 0', fontWeight: 600, fontSize: 14 },
  container: { maxWidth: 1200, margin: '0 auto', padding: '48px 24px' },
  loading: { textAlign: 'center', color: '#6b6b5a', padding: 48 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 28 },
  card: { background: '#fff', border: '1px solid #e8e8e0', borderRadius: 12, overflow: 'hidden', display: 'block', transition: 'transform 0.2s, box-shadow 0.2s' },
  cardImg: { width: '100%', height: 200, objectFit: 'cover' },
  cardBody: { padding: 24 },
  meta: { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 },
  category: { background: '#f0f7f4', color: '#2d6a4f', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  aiBadge: { background: '#f5f3ff', color: '#7c3aed', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: '#1a1a16', marginBottom: 10, lineHeight: 1.3 },
  excerpt: { color: '#6b6b5a', fontSize: 14, lineHeight: 1.6, marginBottom: 16 },
  footer: { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b6b5a', borderTop: '1px solid #e8e8e0', paddingTop: 14 },
  author: { fontWeight: 600, color: '#2d6a4f' },
  readTime: {},
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 48 },
  pageBtn: { padding: '10px 20px', border: '1px solid #e8e8e0', borderRadius: 8, background: '#fff', fontSize: 14, color: '#1a1a16' },
  pageInfo: { color: '#6b6b5a', fontSize: 14 },
};
