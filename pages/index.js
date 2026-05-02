import { useState, useRef, useEffect, useCallback } from 'react';
import Head from 'next/head';

// ── Simple Markdown Renderer ──────────────────────────────────────────────────
function renderMarkdown(text) {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code blocks
  html = html.replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) => {
    return `<div class="code-block"><div class="code-header"><span class="code-lang">${lang || 'code'}</span><button class="copy-btn" onclick="navigator.clipboard.writeText(this.closest('.code-block').querySelector('code').innerText)">Copy</button></div><pre><code>${code.trim()}</code></pre></div>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Italic
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>');

  // Bullet points
  html = html.replace(/^[\-\*] (.+)$/gm, '<li class="md-li">$1</li>');
  html = html.replace(/(<li[^>]*>[\s\S]*?<\/li>)\n?(?=<li|$(?![\s\S]))/gm, '$1');
  html = html.replace(/(<li class="md-li">[\s\S]*?<\/li>)+/g, '<ul class="md-ul">$&</ul>');

  // Numbered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="md-li md-oli">$1</li>');
  html = html.replace(/(<li class="md-li md-oli">[\s\S]*?<\/li>)+/g, '<ol class="md-ol">$&</ol>');

  // Paragraphs (double newline)
  html = html.replace(/\n\n+/g, '</p><p class="md-p">');
  html = '<p class="md-p">' + html + '</p>';

  // Single newlines
  html = html.replace(/([^>])\n([^<])/g, '$1<br>$2');

  // Clean empty paragraphs
  html = html.replace(/<p class="md-p"><\/p>/g, '');

  return html;
}

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <div className="typing-avatar">
        <NexusIcon size={16} />
      </div>
      <div className="typing-dots">
        <span /><span /><span />
      </div>
    </div>
  );
}

// ── NEXUS Icon ────────────────────────────────────────────────────────────────
function NexusIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="14" stroke="#00d4ff" strokeWidth="1.5" opacity="0.4"/>
      <circle cx="16" cy="16" r="9" stroke="#00d4ff" strokeWidth="1.5" opacity="0.7"/>
      <circle cx="16" cy="16" r="4" fill="#00d4ff"/>
      <line x1="16" y1="2" x2="16" y2="7" stroke="#00d4ff" strokeWidth="1.5"/>
      <line x1="16" y1="25" x2="16" y2="30" stroke="#00d4ff" strokeWidth="1.5"/>
      <line x1="2" y1="16" x2="7" y2="16" stroke="#00d4ff" strokeWidth="1.5"/>
      <line x1="25" y1="16" x2="30" y2="16" stroke="#00d4ff" strokeWidth="1.5"/>
    </svg>
  );
}

// ── Send Icon ─────────────────────────────────────────────────────────────────
function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/>
      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  );
}

// ── Starter prompts ───────────────────────────────────────────────────────────
const STARTERS = [
  { emoji: '🤖', text: 'Explain how Large Language Models actually work' },
  { emoji: '⚡', text: 'What\'s the difference between React and Next.js?' },
  { emoji: '🔐', text: 'How does end-to-end encryption work?' },
  { emoji: '🚀', text: 'Best stack for building a SaaS in 2025?' },
  { emoji: '🧠', text: 'What is RAG and why does everyone talk about it?' },
  { emoji: '💻', text: 'Teach me async/await in JavaScript with examples' },
];

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState([
    { id: 1, title: 'Current Session', active: true, date: 'Today' }
  ]);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const autoResize = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  };

  const sendMessage = useCallback(async (text) => {
    const content = (text || input).trim();
    if (!content || loading) return;

    const userMsg = { role: 'user', content };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
      
      // Update conversation title from first message
      if (messages.length === 0) {
        const title = content.slice(0, 40) + (content.length > 40 ? '...' : '');
        setConversations(prev => prev.map(c => c.active ? { ...c, title } : c));
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Ugh, hit a snag there 😅 — ${err.message}. Try again?`,
        error: true
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, messages, loading]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const newChat = () => {
    const id = Date.now();
    setConversations(prev => [
      { id, title: 'New conversation', active: true, date: 'Today' },
      ...prev.map(c => ({ ...c, active: false }))
    ]);
    setMessages([]);
    setInput('');
  };

  return (
    <>
      <Head>
        <title>NEXUS — Your AI Tech Companion</title>
        <meta name="description" content="NEXUS: Your brilliant, friendly AI assistant that speaks tech fluently." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><circle cx='16' cy='16' r='14' stroke='%2300d4ff' stroke-width='2' fill='none'/><circle cx='16' cy='16' r='6' fill='%2300d4ff'/></svg>" />
      </Head>

      <div className="app-shell">
        {/* ── Sidebar ── */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-header">
            <div className="brand">
              <NexusIcon size={28} />
              <span className="brand-name">NEXUS</span>
            </div>
            <button className="icon-btn" onClick={() => setSidebarOpen(false)} title="Close sidebar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <button className="new-chat-btn" onClick={newChat}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Chat
          </button>

          <div className="conv-list">
            <div className="conv-section-label">Recent</div>
            {conversations.map(conv => (
              <button
                key={conv.id}
                className={`conv-item ${conv.active ? 'active' : ''}`}
                onClick={() => {}}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <span className="conv-title">{conv.title}</span>
              </button>
            ))}
          </div>

          <div className="sidebar-footer">
            <div className="model-badge">
              <span className="model-dot" />
              claude-3.5-sonnet
            </div>
            <div className="sidebar-tagline">Powered by OpenRouter</div>
          </div>
        </aside>

        {/* ── Main ── */}
        <main className="main-panel">
          {/* Top bar */}
          <header className="topbar">
            {!sidebarOpen && (
              <button className="icon-btn" onClick={() => setSidebarOpen(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
            )}
            <div className="topbar-brand">
              {!sidebarOpen && <NexusIcon size={22} />}
              {!sidebarOpen && <span className="topbar-name">NEXUS</span>}
            </div>
            <div className="topbar-status">
              <span className="status-dot" />
              <span className="status-text">Online</span>
            </div>
          </header>

          {/* Messages */}
          <div className="messages-area">
            {messages.length === 0 ? (
              <div className="welcome-screen">
                <div className="welcome-icon-wrap">
                  <div className="welcome-ring ring-1" />
                  <div className="welcome-ring ring-2" />
                  <div className="welcome-ring ring-3" />
                  <NexusIcon size={48} />
                </div>
                <h1 className="welcome-title">Hey, I'm <span className="cyan">NEXUS</span></h1>
                <p className="welcome-sub">Your AI companion for all things tech — and everything else. Ask me anything, let's figure it out together 🚀</p>
                <div className="starter-grid">
                  {STARTERS.map((s, i) => (
                    <button key={i} className="starter-card" onClick={() => sendMessage(s.text)}>
                      <span className="starter-emoji">{s.emoji}</span>
                      <span className="starter-text">{s.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="messages-list">
                {messages.map((msg, i) => (
                  <div key={i} className={`message-row ${msg.role}`}>
                    {msg.role === 'assistant' && (
                      <div className="msg-avatar ai-avatar"><NexusIcon size={16} /></div>
                    )}
                    <div className={`bubble ${msg.role} ${msg.error ? 'error' : ''}`}>
                      {msg.role === 'assistant'
                        ? <div className="md-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                        : <p>{msg.content}</p>
                      }
                    </div>
                    {msg.role === 'user' && (
                      <div className="msg-avatar user-avatar">U</div>
                    )}
                  </div>
                ))}
                {loading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="input-area">
            <div className="input-box-wrap">
              <textarea
                ref={textareaRef}
                className="input-box"
                placeholder="Ask NEXUS anything..."
                value={input}
                onChange={e => { setInput(e.target.value); autoResize(); }}
                onKeyDown={handleKey}
                rows={1}
                disabled={loading}
              />
              <button
                className={`send-btn ${(!input.trim() || loading) ? 'disabled' : ''}`}
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
              >
                <SendIcon />
              </button>
            </div>
            <p className="input-hint">NEXUS can make mistakes. Shift+Enter for new line.</p>
          </div>
        </main>
      </div>

      <style jsx global>{`
        /* ── Shell ── */
        .app-shell {
          display: flex;
          height: 100vh;
          background: var(--bg-primary);
          overflow: hidden;
        }

        /* ── Sidebar ── */
        .sidebar {
          width: 260px;
          min-width: 260px;
          background: var(--bg-secondary);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          transition: width 0.25s ease, min-width 0.25s ease, opacity 0.2s;
          overflow: hidden;
        }
        .sidebar.closed {
          width: 0;
          min-width: 0;
          opacity: 0;
          border: none;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 16px 16px;
          border-bottom: 1px solid var(--border);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .brand-name {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.1rem;
          letter-spacing: 0.12em;
          color: var(--accent-cyan);
        }

        .icon-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 6px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          transition: color 0.15s, background 0.15s;
        }
        .icon-btn:hover {
          color: var(--text-primary);
          background: var(--bg-hover);
        }

        .new-chat-btn {
          margin: 12px;
          padding: 10px 14px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 10px;
          color: var(--text-primary);
          font-family: var(--font-display);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .new-chat-btn:hover {
          border-color: var(--accent-cyan);
          color: var(--accent-cyan);
          background: #00d4ff0d;
          box-shadow: 0 0 16px #00d4ff18;
        }

        .conv-list {
          flex: 1;
          overflow-y: auto;
          padding: 8px;
        }
        .conv-section-label {
          font-size: 0.68rem;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          font-weight: 700;
          text-transform: uppercase;
          padding: 8px 8px 4px;
        }
        .conv-item {
          width: 100%;
          background: none;
          border: none;
          color: var(--text-secondary);
          font-family: var(--font-display);
          font-size: 0.82rem;
          cursor: pointer;
          padding: 8px 10px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          text-align: left;
          transition: all 0.15s;
          white-space: nowrap;
          overflow: hidden;
        }
        .conv-item:hover {
          background: var(--bg-hover);
          color: var(--text-primary);
        }
        .conv-item.active {
          background: #00d4ff11;
          color: var(--accent-cyan);
        }
        .conv-title {
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1;
        }

        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid var(--border);
        }
        .model-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          margin-bottom: 4px;
        }
        .model-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent-green);
          box-shadow: 0 0 8px var(--accent-green);
          animation: pulse-dot 2s infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .sidebar-tagline {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        /* ── Main panel ── */
        .main-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
          overflow: hidden;
        }

        /* ── Topbar ── */
        .topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          border-bottom: 1px solid var(--border);
          background: var(--bg-secondary);
          min-height: 56px;
        }
        .topbar-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
        }
        .topbar-name {
          font-weight: 800;
          font-size: 0.95rem;
          letter-spacing: 0.1em;
          color: var(--accent-cyan);
        }
        .topbar-status {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--accent-green);
          box-shadow: 0 0 10px var(--accent-green);
          animation: pulse-dot 2s infinite;
        }
        .status-text {
          font-size: 0.78rem;
          color: var(--text-secondary);
          font-family: var(--font-mono);
        }

        /* ── Messages area ── */
        .messages-area {
          flex: 1;
          overflow-y: auto;
          scroll-behavior: smooth;
        }

        /* ── Welcome Screen ── */
        .welcome-screen {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 24px 32px;
          min-height: 100%;
          text-align: center;
        }
        .welcome-icon-wrap {
          position: relative;
          width: 100px;
          height: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 28px;
        }
        .welcome-ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid var(--accent-cyan);
          animation: spin-ring linear infinite;
        }
        .ring-1 { width: 72px; height: 72px; opacity: 0.35; animation-duration: 8s; }
        .ring-2 { width: 90px; height: 90px; opacity: 0.2; animation-duration: 14s; animation-direction: reverse; }
        .ring-3 { width: 108px; height: 108px; opacity: 0.1; animation-duration: 20s; }
        @keyframes spin-ring {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .welcome-title {
          font-family: var(--font-display);
          font-size: 2.2rem;
          font-weight: 800;
          margin-bottom: 12px;
          letter-spacing: -0.02em;
        }
        .cyan { color: var(--accent-cyan); }
        .welcome-sub {
          font-size: 1rem;
          color: var(--text-secondary);
          max-width: 480px;
          line-height: 1.6;
          margin-bottom: 40px;
        }
        .starter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 10px;
          width: 100%;
          max-width: 680px;
        }
        .starter-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 14px 16px;
          cursor: pointer;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          text-align: left;
          transition: all 0.2s;
          font-family: var(--font-display);
          color: var(--text-secondary);
        }
        .starter-card:hover {
          border-color: var(--accent-cyan);
          background: #00d4ff08;
          color: var(--text-primary);
          transform: translateY(-1px);
          box-shadow: 0 4px 24px #00d4ff14;
        }
        .starter-emoji { font-size: 1.1rem; margin-top: 1px; }
        .starter-text { font-size: 0.83rem; line-height: 1.4; }

        /* ── Messages list ── */
        .messages-list {
          padding: 24px 0 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .message-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 6px 20px;
          animation: msg-in 0.25s ease;
        }
        @keyframes msg-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .message-row.user { flex-direction: row-reverse; }

        .msg-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .ai-avatar {
          background: #00d4ff14;
          border: 1px solid #00d4ff33;
        }
        .user-avatar {
          background: var(--bg-card);
          border: 1px solid var(--border);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--accent-cyan);
        }

        .bubble {
          max-width: min(680px, 80%);
          border-radius: 16px;
          padding: 13px 18px;
          font-size: 0.93rem;
          line-height: 1.65;
        }
        .bubble.assistant {
          background: var(--ai-bubble);
          border: 1px solid var(--border);
          color: var(--text-primary);
          border-bottom-left-radius: 4px;
        }
        .bubble.user {
          background: #0a2540;
          border: 1px solid #1a3a5c;
          color: var(--text-primary);
          border-bottom-right-radius: 4px;
        }
        .bubble.error {
          border-color: #ff4b4b44;
          background: #ff4b4b0a;
        }

        /* ── Markdown styles ── */
        .md-content { line-height: 1.7; }
        .md-p { margin-bottom: 10px; }
        .md-p:last-child { margin-bottom: 0; }
        .md-h1, .md-h2, .md-h3 {
          font-family: var(--font-display);
          font-weight: 700;
          margin: 16px 0 8px;
          color: var(--text-primary);
        }
        .md-h1 { font-size: 1.25rem; color: var(--accent-cyan); }
        .md-h2 { font-size: 1.1rem; }
        .md-h3 { font-size: 0.98rem; }
        .md-ul, .md-ol {
          padding-left: 20px;
          margin: 8px 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .md-li { line-height: 1.6; }
        .inline-code {
          background: #00d4ff12;
          border: 1px solid #00d4ff28;
          color: var(--accent-cyan);
          padding: 1px 6px;
          border-radius: 4px;
          font-size: 0.85em;
        }
        .code-block {
          background: #080c12;
          border: 1px solid var(--border);
          border-radius: 10px;
          margin: 12px 0;
          overflow: hidden;
        }
        .code-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 14px;
          background: #0d1520;
          border-bottom: 1px solid var(--border);
        }
        .code-lang {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--accent-cyan);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .copy-btn {
          background: none;
          border: 1px solid var(--border);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.7rem;
          padding: 3px 8px;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.15s;
        }
        .copy-btn:hover {
          color: var(--accent-cyan);
          border-color: var(--accent-cyan);
        }
        .code-block pre {
          padding: 14px;
          overflow-x: auto;
          font-size: 0.83rem;
          line-height: 1.6;
          color: #b5d4f0;
        }

        /* ── Typing indicator ── */
        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 20px;
        }
        .typing-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #00d4ff14;
          border: 1px solid #00d4ff33;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .typing-dots {
          display: flex;
          gap: 5px;
          padding: 12px 16px;
          background: var(--ai-bubble);
          border: 1px solid var(--border);
          border-radius: 16px;
          border-bottom-left-radius: 4px;
        }
        .typing-dots span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--accent-cyan);
          animation: bounce-dot 1.2s infinite;
        }
        .typing-dots span:nth-child(2) { animation-delay: 0.15s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.3s; }
        @keyframes bounce-dot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-8px); opacity: 1; }
        }

        /* ── Input area ── */
        .input-area {
          padding: 16px 20px 20px;
          background: var(--bg-primary);
          border-top: 1px solid var(--border);
        }
        .input-box-wrap {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 10px 12px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input-box-wrap:focus-within {
          border-color: #00d4ff44;
          box-shadow: 0 0 24px #00d4ff14;
        }
        .input-box {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: var(--font-display);
          font-size: 0.93rem;
          line-height: 1.5;
          resize: none;
          max-height: 200px;
          min-height: 24px;
        }
        .input-box::placeholder {
          color: var(--text-muted);
        }
        .send-btn {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: var(--accent-cyan);
          border: none;
          color: #000;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .send-btn:hover:not(.disabled) {
          background: #22e0ff;
          box-shadow: 0 0 20px #00d4ff55;
          transform: scale(1.05);
        }
        .send-btn.disabled {
          background: var(--bg-hover);
          color: var(--text-muted);
          cursor: not-allowed;
        }
        .input-hint {
          text-align: center;
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 8px;
        }

        /* ── Responsive ── */
        @media (max-width: 640px) {
          .sidebar { display: none; }
          .welcome-title { font-size: 1.6rem; }
          .starter-grid { grid-template-columns: 1fr; }
          .topbar { padding: 10px 14px; }
          .input-area { padding: 12px 14px 16px; }
          .messages-list { padding: 16px 0 4px; }
          .message-row { padding: 4px 14px; }
          .bubble { max-width: 90%; }
        }
      `}</style>
    </>
  );
}
