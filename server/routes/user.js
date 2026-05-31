const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Post = require('../models/Post');

router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) return res.status(404).json({ message: 'Not found' });
    const posts = await Post.find({ author: user._id, status: 'published' }).sort({ createdAt: -1 });
    res.json({ user, posts });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { bio, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { bio, avatar }, { new: true }).select('-password');
    res.json(user);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
