# Inkwell AI — AI-Powered Blog Platform

A full-stack blogging platform with **GPT-4o-mini-powered AI tools** for content generation, SEO optimization, title suggestions, and text improvement.

## Tech Stack
- **Frontend**: React.js 18, React Router v6, React Markdown
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **AI**: OpenAI API (GPT-4o-mini)
- **Auth**: JWT (7-day expiry)

## Features
- ✅ User registration & login (JWT)
- ✅ Rich Markdown editor with live preview
- ✅ **AI Content Generation** — full blog posts from a topic
- ✅ **AI Title Suggestions** — 5 SEO-friendly titles
- ✅ **AI SEO Optimizer** — meta title, description, tags
- ✅ **AI Text Improver** — rewrite/improve any section
- ✅ Draft & publish workflow
- ✅ Post search, categories, tags, views, likes
- ✅ Author dashboard with post management
- ✅ Read time estimation
- ✅ AI-generated content badge

## Project Structure
```
ai-blog/
├── server/
│   ├── models/         # User, Post (Mongoose)
│   ├── routes/         # auth, posts, ai, user
│   ├── middleware/     # JWT auth
│   └── index.js
└── client/
    └── src/
        ├── context/    # AuthContext
        ├── pages/      # Home, Post, Editor, Auth, Dashboard
        ├── components/ # Navbar
        └── App.js
```

## Setup & Run

### 1. Clone & install
```bash
git clone <your-repo-url>
cd ai-blog
```

### 2. Backend
```bash
cd server
npm install
cp .env.example .env   # Add your MongoDB URI and OpenAI key
npm run dev
```

### 3. Frontend
```bash
cd client
npm install
npm start              # Runs on port 3001
```

### Environment Variables (server/.env)
```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/aiblog
JWT_SECRET=your_long_random_secret
OPENAI_API_KEY=sk-your-openai-api-key
CLIENT_URL=http://localhost:3001
```

## AI API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/ai/generate | Generate full blog post |
| POST | /api/ai/titles | Get 5 title suggestions |
| POST | /api/ai/seo | Generate meta title, description, tags |
| POST | /api/ai/improve | Rewrite/improve a text section |

## Blog API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/posts | List published posts (paginated) |
| GET | /api/posts/:slug | Single post |
| POST | /api/posts | Create post (auth) |
| PUT | /api/posts/:id | Update post (auth) |
| DELETE | /api/posts/:id | Delete post (auth) |
| POST | /api/posts/:id/like | Like/unlike (auth) |
| GET | /api/posts/user/my | My posts (auth) |

## Key Design Decisions
- **Slugs**: Auto-generated from title + timestamp to ensure uniqueness
- **Read time**: Calculated server-side at save (~200 wpm)
- **AI badge**: Posts marked with `aiGenerated: true` show a "✦ AI-assisted" badge
- **SEO auto-apply**: SEO optimizer writes directly to metaTitle/metaDescription/tags fields
