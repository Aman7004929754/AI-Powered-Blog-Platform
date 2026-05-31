import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function PostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/posts/${slug}`)
      .then(r => setPost(r.data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div style={s.loading}>Loading…</div>;
  if (!post) return <div style={s.loading}>Post not found. <Link to="/">← Home</Link></div>;

  return (
    <div style={s.page}>
      <div style={s.container}>
        <Link to="/" style={s.back}>← All Posts</Link>

        <div style={s.header}>
          <div style={s.metaRow}>
            <span style={s.category}>{post.category}</span>
            {post.aiGenerated && <span style={s.aiBadge}>✦ AI-assisted</span>}
            <span style={s.readTime}>{post.readTime} min read</span>
          </div>
          <h1 style={s.title}>{post.title}</h1>
          <div style={s.authorRow}>
            <div style={s.authorAvatar}>{post.author?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div style={s.authorName}>{post.author?.username}</div>
              <div style={s.date}>{new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} · {post.views} views</div>
            </div>
          </div>
          {post.tags?.length > 0 && (
            <div style={s.tags}>{post.tags.map(t => <span key={t} style={s.tag}>#{t}</span>)}</div>
          )}
        </div>

        {post.coverImage && <img src={post.coverImage} alt={post.title} style={s.coverImg} />}

        <div style={s.content}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#fafaf7' },
  container: { maxWidth: 760, margin: '0 auto', padding: '40px 24px 80px' },
  loading: { textAlign: 'center', padding: 80, color: '#6b6b5a' },
  back: { color: '#2d6a4f', fontSize: 14, fontWeight: 500, display: 'inline-block', marginBottom: 32 },
  header: { marginBottom: 32 },
  metaRow: { display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' },
  category: { background: '#f0f7f4', color: '#2d6a4f', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  aiBadge: { background: '#f5f3ff', color: '#7c3aed', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  readTime: { color: '#6b6b5a', fontSize: 13 },
  title: { fontFamily: "'Playfair Display', serif", fontSize: 46, fontWeight: 900, color: '#1a1a16', lineHeight: 1.2, marginBottom: 24 },
  authorRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  authorAvatar: { width: 44, height: 44, borderRadius: '50%', background: '#2d6a4f', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 18 },
  authorName: { fontWeight: 600, color: '#1a1a16', fontSize: 15 },
  date: { color: '#6b6b5a', fontSize: 13 },
  tags: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  tag: { color: '#6b6b5a', fontSize: 13 },
  coverImg: { width: '100%', borderRadius: 12, marginBottom: 40, maxHeight: 400, objectFit: 'cover' },
  content: { lineHeight: 1.8, fontSize: 17, color: '#1a1a16' },
};
