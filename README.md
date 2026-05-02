# NEXUS — Your AI Tech Companion 🤖

A sleek, ChatGPT-style AI assistant powered by OpenRouter and Claude 3.5 Sonnet. Built with Next.js and designed for one-click Vercel deployment.

## Features

- 🎨 Beautiful dark tech UI with cyan glow aesthetic
- 💬 Full conversation history in session
- ✨ Markdown rendering with syntax-highlighted code blocks
- 📋 One-click code copy
- 🧠 Powered by Claude 3.5 Sonnet via OpenRouter
- 📱 Fully responsive (mobile-friendly)
- ⚡ Built with Next.js 14

---

## Local Development

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/nexus-ai.git
cd nexus-ai
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local and paste your OpenRouter API key
```

### 4. Run locally
```bash
npm run dev
# Open http://localhost:3000
```

---

## Deploy to GitHub + Vercel

### Step 1 — Create a GitHub Repository

1. Go to [github.com](https://github.com) and log in
2. Click **New** (top-left green button)
3. Name it `nexus-ai`, set it to **Public** or **Private**
4. Do NOT initialize with README (you already have files)
5. Click **Create repository**

### Step 2 — Push your code to GitHub

In your project folder, run these commands:

```bash
git init
git add .
git commit -m "🚀 Initial commit — NEXUS AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nexus-ai.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New → Project**
3. Find your `nexus-ai` repo and click **Import**
4. Under **Environment Variables**, add:
   - Name: `OPENROUTER_API_KEY`
   - Value: `sk-or-v1-...` (your full key)
5. Click **Deploy** 🚀

Vercel will build and deploy automatically. You'll get a live URL like:
`https://nexus-ai-yourusername.vercel.app`

### Step 4 — Auto-deploy on push (free!)

Every time you `git push` to `main`, Vercel will automatically redeploy. No extra setup needed.

---

## Environment Variables

| Variable | Description |
|---|---|
| `OPENROUTER_API_KEY` | Your OpenRouter API key |

> ⚠️ Never commit `.env.local` to Git — it's already in `.gitignore`

---

## Tech Stack

- **Framework**: Next.js 14
- **AI**: Claude 3.5 Sonnet via OpenRouter API
- **Styling**: CSS-in-JS (no external CSS framework needed)
- **Fonts**: Syne + Space Mono (Google Fonts)
- **Deployment**: Vercel

---

Made with ⚡ by NEXUS
