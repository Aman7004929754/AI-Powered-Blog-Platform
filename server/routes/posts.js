const router = require('express').Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');

const makeSlug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  + '-' + Date.now().toString(36);

// Public: list published posts
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 12, tag, category, search } = req.query;
    const query = { status: 'published' };
    if (tag) query.tags = tag;
    if (category) query.category = category;
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
    ];
    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', '-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    res.json({ posts, total, pages: Math.ceil(total / limit), page: +page });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Public: single post by slug
router.get('/:slug', async (req, res) => {
  try {
    const post = await Post.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', '-password');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Auth: create post
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, tags, category, coverImage, status, metaTitle, metaDescription, aiGenerated } = req.body;
    const post = await Post.create({
      title, content, tags, category, coverImage, status, metaTitle, metaDescription, aiGenerated,
      author: req.user._id,
      slug: makeSlug(title),
    });
    res.status(201).json(await post.populate('author', '-password'));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Auth: update post
router.put('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, author: req.user._id });
    if (!post) return res.status(404).json({ message: 'Not found or unauthorized' });
    Object.assign(post, req.body);
    await post.save();
    res.json(await post.populate('author', '-password'));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Auth: delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    await Post.deleteOne({ _id: req.params.id, author: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Auth: like/unlike
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const idx = post.likes.indexOf(req.user._id);
    if (idx > -1) post.likes.splice(idx, 1);
    else post.likes.push(req.user._id);
    await post.save();
    res.json({ likes: post.likes.length, liked: idx === -1 });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Auth: my drafts + published
router.get('/user/my', auth, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user._id }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
