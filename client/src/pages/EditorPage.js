import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const CATEGORIES = ['Technology', 'Science', 'Health', 'Finance', 'Travel', 'Food', 'Culture', 'General'];

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('write'); // write | preview | ai
  const [form, setForm] = useState({ title: '', content: '', category: 'General', tags: '', coverImage: '', status: 'draft', metaTitle: '', metaDescription: '', aiGenerated: false });
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiTone, setAiTone] = useState('informative');
  const [aiLength, setAiLength] = useState('medium');
  const [aiKeywords, setAiKeywords] = useState('');
  const [titleSuggestions, setTitleSuggestions] = useState([]);
  const [seoData, setSeoData] = useState(null);
  const [improveText, setImproveText] = useState('');
  const [improveInstruction, setImproveInstruction] = useState('');
  const [improved, setImproved] = useState('');
  const [aiPanel, setAiPanel] = useState('generate'); // generate | titles | seo | improve

  useEffect(() => {
    if (id) {
      axios.get(`/posts/user/my`).then(r => {
        const post = r.data.find(p => p._id === id);
        if (post) setForm({ ...post, tags: post.tags?.join(', ') || '' });
      });
    }
  }, [id]);

  const save = async (status) => {
    setSaving(true);
    try {
      const payload = { ...form, status, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (id) await axios.put(`/posts/${id}`, payload);
      else await axios.post('/posts', payload);
      navigate('/dashboard');
    } catch (e) { alert(e.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const generateContent = async () => {
    if (!aiTopic) return;
    setAiLoading(true);
    try {
      const res = await axios.post('/ai/generate', {
        topic: aiTopic, tone: aiTone, length: aiLength,
        keywords: aiKeywords.split(',').map(k => k.trim()).filter(Boolean),
      });
      setForm(f => ({ ...f, content: res.data.content, aiGenerated: true }));
      if (!form.title) setForm(f => ({ ...f, title: aiTopic }));
      setTab('write');
    } catch (e) { alert(e.response?.data?.message || 'AI generation failed'); }
    finally { setAiLoading(false); }
  };

  const getSuggestions = async () => {
    if (!aiTopic) return;
    setAiLoading(true);
    try {
      const res = await axios.post('/ai/titles', { topic: aiTopic });
      setTitleSuggestions(res.data.titles);
    } catch (e) { alert('Failed to get suggestions'); }
    finally { setAiLoading(false); }
  };

  const getSeo = async () => {
    setAiLoading(true);
    try {
      const res = await axios.post('/ai/seo', { title: form.title, content: form.content });
      setSeoData(res.data);
      setForm(f => ({ ...f, metaTitle: res.data.metaTitle, metaDescription: res.data.metaDescription, tags: res.data.tags?.join(', ') }));
    } catch (e) { alert('Failed to get SEO data'); }
    finally { setAiLoading(false); }
  };

  const getImproved = async () => {
    if (!improveText) return;
    setAiLoading(true);
    try {
      const res = await axios.post('/ai/improve', { text: improveText, instruction: improveInstruction });
      setImproved(res.data.improved);
    } catch (e) { alert('Failed to improve text'); }
    finally { setAiLoading(false); }
  };

  return (
    <div style={s.page}>
      {/* Top bar */}
      <div style={s.topBar}>
        <div style={s.topLeft}>
          <button style={s.backBtn} onClick={() => navigate('/dashboard')}>← Back</button>
          <input style={s.titleInput} placeholder="Post title..." value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} />
        </div>
        <div style={s.topActions}>
          <select style={s.select} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <button style={s.draftBtn} onClick={() => save('draft')} disabled={saving}>Save Draft</button>
          <button style={s.publishBtn} onClick={() => save('published')} disabled={saving}>Publish</button>
        </div>
      </div>

      <div style={s.body}>
        {/* Editor panel */}
        <div style={s.editorPanel}>
          <div style={s.tabs}>
            {['write', 'preview', 'ai'].map(t => (
              <button key={t} style={{ ...s.tabBtn, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>
                {t === 'write' ? '✏️ Write' : t === 'preview' ? '👁 Preview' : '✦ AI Tools'}
              </button>
            ))}
          </div>

          {tab === 'write' && (
            <textarea style={s.editor} placeholder="Write your post in Markdown..." value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })} />
          )}

          {tab === 'preview' && (
            <div style={s.preview}>
              {form.content ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{form.content}</ReactMarkdown>
                : <p style={{ color: '#6b6b5a' }}>Nothing to preview yet...</p>}
            </div>
          )}

          {tab === 'ai' && (
            <div style={s.aiPanel}>
              <div style={s.aiTabs}>
                {[['generate','Generate Content'],['titles','Title Ideas'],['seo','SEO Optimizer'],['improve','Improve Text']].map(([k, label]) => (
                  <button key={k} style={{ ...s.aiTabBtn, ...(aiPanel === k ? s.aiTabActive : {}) }} onClick={() => setAiPanel(k)}>{label}</button>
                ))}
              </div>

              {aiPanel === 'generate' && (
                <div style={s.aiSection}>
                  <h3 style={s.aiTitle}>✦ Generate Blog Content</h3>
                  <input style={s.aiInput} placeholder="Topic (e.g. 'The future of renewable energy')" value={aiTopic}
                    onChange={e => setAiTopic(e.target.value)} />
                  <div style={s.aiRow}>
                    <div style={s.aiField}>
                      <label style={s.label}>Tone</label>
                      <select style={s.select} value={aiTone} onChange={e => setAiTone(e.target.value)}>
                        {['informative','conversational','persuasive','technical','creative'].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div style={s.aiField}>
                      <label style={s.label}>Length</label>
                      <select style={s.select} value={aiLength} onChange={e => setAiLength(e.target.value)}>
                        <option value="short">Short (~300w)</option>
                        <option value="medium">Medium (~600w)</option>
                        <option value="long">Long (~1200w)</option>
                      </select>
                    </div>
                  </div>
                  <input style={s.aiInput} placeholder="Keywords (comma-separated)" value={aiKeywords}
                    onChange={e => setAiKeywords(e.target.value)} />
                  <button style={s.aiBtn} onClick={generateContent} disabled={aiLoading || !aiTopic}>
                    {aiLoading ? 'Generating...' : '✦ Generate Post'}
                  </button>
                </div>
              )}

              {aiPanel === 'titles' && (
                <div style={s.aiSection}>
                  <h3 style={s.aiTitle}>✦ Title Suggestions</h3>
                  <input style={s.aiInput} placeholder="What's your post about?" value={aiTopic}
                    onChange={e => setAiTopic(e.target.value)} />
                  <button style={s.aiBtn} onClick={getSuggestions} disabled={aiLoading || !aiTopic}>
                    {aiLoading ? 'Thinking...' : '✦ Get Titles'}
                  </button>
                  {titleSuggestions.map((t, i) => (
                    <div key={i} style={s.suggestion} onClick={() => setForm(f => ({ ...f, title: t }))}>
                      {t}
                    </div>
                  ))}
                </div>
              )}

              {aiPanel === 'seo' && (
                <div style={s.aiSection}>
                  <h3 style={s.aiTitle}>✦ SEO Optimizer</h3>
                  <p style={s.aiHint}>Make sure you have a title and some content first.</p>
                  <button style={s.aiBtn} onClick={getSeo} disabled={aiLoading || !form.title}>
                    {aiLoading ? 'Analyzing...' : '✦ Generate SEO Data'}
                  </button>
                  {seoData && (
                    <div style={s.seoResult}>
                      <p><strong>Meta Title:</strong> {seoData.metaTitle}</p>
                      <p><strong>Meta Description:</strong> {seoData.metaDescription}</p>
                      <p><strong>Tags:</strong> {seoData.tags?.join(', ')}</p>
                      <p style={{ color: '#2d6a4f', fontSize: 12, marginTop: 8 }}>✓ Applied to your post</p>
                    </div>
                  )}
                </div>
              )}

              {aiPanel === 'improve' && (
                <div style={s.aiSection}>
                  <h3 style={s.aiTitle}>✦ Improve Text</h3>
                  <textarea style={s.aiTextarea} placeholder="Paste text to improve..." value={improveText}
                    onChange={e => setImproveText(e.target.value)} rows={4} />
                  <input style={s.aiInput} placeholder="Instruction (e.g. 'make it more engaging')" value={improveInstruction}
                    onChange={e => setImproveInstruction(e.target.value)} />
                  <button style={s.aiBtn} onClick={getImproved} disabled={aiLoading || !improveText}>
                    {aiLoading ? 'Improving...' : '✦ Improve'}
                  </button>
                  {improved && (
                    <div style={s.improvedBox}>
                      <p style={s.improvedLabel}>Improved version:</p>
                      <p style={{ lineHeight: 1.7, fontSize: 14 }}>{improved}</p>
                      <button style={s.applyBtn} onClick={() => setForm(f => ({ ...f, content: f.content.replace(improveText, improved) }))}>
                        Apply to post
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={s.sidebar}>
          <div style={s.sideCard}>
            <h3 style={s.sideTitle}>Post Settings</h3>
            <label style={s.label}>Cover Image URL</label>
            <input style={s.sideInput} placeholder="https://..." value={form.coverImage}
              onChange={e => setForm({ ...form, coverImage: e.target.value })} />
            <label style={s.label}>Tags (comma-separated)</label>
            <input style={s.sideInput} placeholder="react, javascript, tutorial" value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })} />
            <label style={s.label}>Meta Title</label>
            <input style={s.sideInput} placeholder="SEO title" value={form.metaTitle}
              onChange={e => setForm({ ...form, metaTitle: e.target.value })} />
            <label style={s.label}>Meta Description</label>
            <textarea style={{ ...s.sideInput, height: 72, resize: 'none' }} placeholder="SEO description" value={form.metaDescription}
              onChange={e => setForm({ ...form, metaDescription: e.target.value })} />
            {form.aiGenerated && <div style={s.aiFlag}>✦ This post contains AI-generated content</div>}
          </div>
          <div style={s.wordCount}>
            {form.content.split(/\s+/).filter(Boolean).length} words · ~{Math.ceil(form.content.split(/\s+/).filter(Boolean).length / 200)} min read
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#fafaf7', display: 'flex', flexDirection: 'column' },
  topBar: { background: '#fff', borderBottom: '1px solid #e8e8e0', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, position: 'sticky', top: 0, zIndex: 10 },
  topLeft: { display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 },
  backBtn: { background: 'none', border: 'none', color: '#6b6b5a', fontSize: 14, padding: '6px 0', flexShrink: 0 },
  titleInput: { flex: 1, border: 'none', background: 'transparent', fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: '#1a1a16', outline: 'none', minWidth: 0 },
  topActions: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  select: { padding: '8px 12px', border: '1px solid #e8e8e0', borderRadius: 7, fontSize: 13, color: '#1a1a16', background: '#fafaf7', outline: 'none' },
  draftBtn: { padding: '8px 16px', border: '1px solid #e8e8e0', borderRadius: 7, background: '#fff', fontSize: 13, fontWeight: 600, color: '#1a1a16' },
  publishBtn: { padding: '8px 18px', background: '#2d6a4f', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 600, color: '#fff' },
  body: { flex: 1, display: 'flex', gap: 0, maxWidth: 1400, margin: '0 auto', width: '100%', padding: '0 0' },
  editorPanel: { flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid #e8e8e0' },
  tabs: { display: 'flex', gap: 0, borderBottom: '1px solid #e8e8e0', background: '#fff' },
  tabBtn: { padding: '12px 20px', border: 'none', background: 'none', color: '#6b6b5a', fontSize: 13, fontWeight: 500, borderBottom: '2px solid transparent', cursor: 'pointer' },
  tabActive: { color: '#2d6a4f', borderBottomColor: '#2d6a4f' },
  editor: { flex: 1, border: 'none', outline: 'none', resize: 'none', padding: '28px 32px', fontSize: 16, lineHeight: 1.8, color: '#1a1a16', fontFamily: "'Instrument Sans', sans-serif", background: '#fafaf7', minHeight: 'calc(100vh - 130px)' },
  preview: { flex: 1, padding: '28px 32px', lineHeight: 1.8, fontSize: 16, color: '#1a1a16', overflowY: 'auto' },
  aiPanel: { flex: 1, display: 'flex', flexDirection: 'column', background: '#fafaf7' },
  aiTabs: { display: 'flex', gap: 0, borderBottom: '1px solid #e8e8e0', background: '#fff' },
  aiTabBtn: { padding: '10px 16px', border: 'none', background: 'none', color: '#6b6b5a', fontSize: 12, fontWeight: 500, borderBottom: '2px solid transparent', cursor: 'pointer' },
  aiTabActive: { color: '#7c3aed', borderBottomColor: '#7c3aed' },
  aiSection: { padding: 28, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' },
  aiTitle: { fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: '#1a1a16', marginBottom: 4 },
  aiHint: { color: '#6b6b5a', fontSize: 13 },
  aiInput: { padding: '11px 14px', border: '1px solid #e8e8e0', borderRadius: 8, fontSize: 14, color: '#1a1a16', background: '#fff', outline: 'none' },
  aiTextarea: { padding: '11px 14px', border: '1px solid #e8e8e0', borderRadius: 8, fontSize: 14, color: '#1a1a16', background: '#fff', outline: 'none', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6 },
  aiRow: { display: 'flex', gap: 12 },
  aiField: { flex: 1, display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 12, fontWeight: 600, color: '#6b6b5a', textTransform: 'uppercase', letterSpacing: '0.5px' },
  aiBtn: { padding: '12px 20px', background: 'linear-gradient(135deg, #7c3aed, #5b21b6)', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 14, letterSpacing: '0.3px' },
  suggestion: { padding: '12px 16px', background: '#fff', border: '1px solid #e8e8e0', borderRadius: 8, cursor: 'pointer', fontSize: 14, color: '#1a1a16', lineHeight: 1.4 },
  seoResult: { background: '#fff', border: '1px solid #e8e8e0', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, lineHeight: 1.5 },
  improvedBox: { background: '#fff', border: '1px solid #e8e8e0', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 },
  improvedLabel: { fontWeight: 700, color: '#7c3aed', fontSize: 13 },
  applyBtn: { padding: '8px 16px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 600, alignSelf: 'flex-start' },
  sidebar: { width: 300, flexShrink: 0, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 },
  sideCard: { background: '#fff', border: '1px solid #e8e8e0', borderRadius: 10, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 },
  sideTitle: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 16, color: '#1a1a16', marginBottom: 4 },
  sideInput: { padding: '9px 12px', border: '1px solid #e8e8e0', borderRadius: 7, fontSize: 13, color: '#1a1a16', background: '#fafaf7', outline: 'none', width: '100%' },
  aiFlag: { background: '#f5f3ff', color: '#7c3aed', padding: '8px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600 },
  wordCount: { color: '#6b6b5a', fontSize: 12, textAlign: 'center', padding: '8px 0' },
};
