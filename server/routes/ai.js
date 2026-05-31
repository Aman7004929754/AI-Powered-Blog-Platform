const router = require('express').Router();
const auth = require('../middleware/auth');
const OpenAI = require('openai');

const apiKey = process.env.OPENAI_API_KEY;
const hasApiKey = apiKey && apiKey !== 'sk-your-openai-key-here' && apiKey.trim() !== '';
const openai = hasApiKey ? new OpenAI({ apiKey }) : null;

// Mock Generator Helpers
const getMockContent = (topic, tone, length, keywords) => {
  const kwList = keywords && keywords.length > 0 ? keywords.join(', ') : 'innovation, design, efficiency';
  return `# Exploring ${topic}

In today's fast-paced world, understanding **${topic}** has become more crucial than ever. Whether you are a professional working in the field or an enthusiast seeking to learn more, the impact of these developments cannot be understated. 

In this article, we will examine the core concepts, address how **${kwList}** play a vital role, and outline what the future holds.

## The Significance of ${topic}

At its core, ${topic} represents a paradigm shift. Historically, we have approached these challenges with traditional tools. However, modern advancements have completely revolutionized this space. 

Here are three key reasons why this matters:
1. **Accelerated Growth**: The speed at which this domain is evolving is unprecedented.
2. **Enhanced Collaboration**: Tools and systems now allow teams to collaborate across borders instantly.
3. **Integration of AI**: Artificial intelligence is transforming how we analyze data and make decisions regarding ${topic}.

When we incorporate keywords like *${kwList}*, we begin to see a pattern of sustainable growth and modernization.

## Overcoming Key Challenges

No major evolution comes without obstacles. In our journey to optimize ${topic}, we must navigate a complex web of requirements, security concerns, and integration hurdles. 

- **Security**: Safeguarding data and user privacy is paramount.
- **Scalability**: Solutions must be built to scale as user demands increase.
- **Usability**: Even the most powerful tools are useless if they aren't intuitive for the end-user.

By focusing on user-centered design and robust infrastructure, these challenges can be effectively transformed into opportunities.

## Conclusion

To conclude, **${topic}** is not just a passing trend; it is the foundation of future progress. As we continue to refine our processes and embrace new technologies, we will unlock even greater value.

Stay tuned for more updates as we follow this exciting journey!`;
};

const getMockTitles = (topic) => {
  return [
    `The Ultimate Guide to ${topic} in 2026`,
    `Why ${topic} is Changing Everything We Know`,
    `5 Surprising Facts About ${topic} You Need to Know`,
    `How to Master ${topic} and Build Better Solutions`,
    `The Future of ${topic}: Trends and Predictions`
  ];
};

const getMockSeo = (title) => {
  const cleanTitle = title ? title.trim() : 'AI Blog Post';
  const tags = [
    cleanTitle.toLowerCase().split(' ').slice(0, 2).join('-'),
    'ai-generation',
    'blogging',
    'content-creation',
    'seo-tips'
  ].map(t => t.replace(/[^a-z0-9-]/g, ''));
  
  return {
    metaTitle: `${cleanTitle.slice(0, 45)} | Inkwell AI`,
    metaDescription: `Discover the latest insights on ${cleanTitle}. Read the full analysis, key takeaways, and expert predictions on Inkwell AI.`,
    tags: tags.slice(0, 5)
  };
};

const getMockImproved = (text, instruction) => {
  const inst = instruction ? instruction.toLowerCase() : 'make it better';
  if (inst.includes('engaging') || inst.includes('catchy')) {
    return `Are you ready to transform your approach? Let's dive in: "${text.trim()}" represents a massive leap forward, capturing minds and delivering real-world impact.`;
  }
  if (inst.includes('clear') || inst.includes('simplify')) {
    return `To make this clearer: ${text.trim()}. This streamlined version ensures key ideas are communicated efficiently and are easy to understand.`;
  }
  return `"${text.trim()}" - This has been optimized for flow, tone, and professional clarity.`;
};

// Generate blog content
router.post('/generate', auth, async (req, res) => {
  try {
    const { topic, tone = 'informative', length = 'medium', keywords = [] } = req.body;
    
    if (!openai) {
      console.log('🤖 Running /generate in Mock Mode');
      return res.json({ content: getMockContent(topic, tone, length, keywords) });
    }

    const wordTarget = length === 'short' ? 300 : length === 'long' ? 1200 : 600;
    const prompt = `Write a ${tone} blog post about: "${topic}".
${keywords.length ? `Incorporate these keywords naturally: ${keywords.join(', ')}.` : ''}
Target length: ~${wordTarget} words.
Format in Markdown with proper headings (##), bullet points where relevant, and a strong introduction and conclusion.
Return ONLY the blog post content, no preamble.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
    });

    res.json({ content: completion.choices[0].message.content });
  } catch (e) {
    if (e.code === 'invalid_api_key' || e.message.includes('API key')) {
      console.log('⚠️ OpenAI Call failed (Auth). Falling back to Mock Mode.');
      const { topic, tone, length, keywords } = req.body;
      return res.json({ content: getMockContent(topic, tone, length, keywords) });
    }
    res.status(500).json({ message: e.message });
  }
});

// Generate title suggestions
router.post('/titles', auth, async (req, res) => {
  try {
    const { topic } = req.body;
    
    if (!openai) {
      console.log('🤖 Running /titles in Mock Mode');
      return res.json({ titles: getMockTitles(topic) });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: `Generate 5 catchy, SEO-friendly blog post titles about: "${topic}". Return as a JSON array of strings only.` }],
      max_tokens: 200,
    });
    const titles = JSON.parse(completion.choices[0].message.content.replace(/```json|```/g, '').trim());
    res.json({ titles });
  } catch (e) {
    if (e.code === 'invalid_api_key' || e.message.includes('API key')) {
      console.log('⚠️ OpenAI Call failed (Auth). Falling back to Mock Mode.');
      return res.json({ titles: getMockTitles(req.body.topic) });
    }
    res.status(500).json({ message: e.message });
  }
});

// SEO meta suggestions
router.post('/seo', auth, async (req, res) => {
  try {
    const { title, content } = req.body;
    
    if (!openai) {
      console.log('🤖 Running /seo in Mock Mode');
      return res.json(getMockSeo(title));
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: `For this blog post titled "${title}", generate SEO metadata. Return JSON with keys: metaTitle (max 60 chars), metaDescription (max 160 chars), tags (array of 5 strings). Content preview: ${content.slice(0, 500)}` }],
      max_tokens: 300,
    });
    const seo = JSON.parse(completion.choices[0].message.content.replace(/```json|```/g, '').trim());
    res.json(seo);
  } catch (e) {
    if (e.code === 'invalid_api_key' || e.message.includes('API key')) {
      console.log('⚠️ OpenAI Call failed (Auth). Falling back to Mock Mode.');
      return res.json(getMockSeo(req.body.title));
    }
    res.status(500).json({ message: e.message });
  }
});

// Improve/rewrite section
router.post('/improve', auth, async (req, res) => {
  try {
    const { text, instruction } = req.body;
    
    if (!openai) {
      console.log('🤖 Running /improve in Mock Mode');
      return res.json({ improved: getMockImproved(text, instruction) });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: `${instruction || 'Improve the following text, making it more engaging and clear'}:\n\n${text}` }],
      max_tokens: 1000,
    });
    res.json({ improved: completion.choices[0].message.content });
  } catch (e) {
    if (e.code === 'invalid_api_key' || e.message.includes('API key')) {
      console.log('⚠️ OpenAI Call failed (Auth). Falling back to Mock Mode.');
      return res.json({ improved: getMockImproved(req.body.text, req.body.instruction) });
    }
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
