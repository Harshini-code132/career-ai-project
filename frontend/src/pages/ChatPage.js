import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send, Brain, User, Sparkles, RefreshCw,
  Copy, Check, Trash2, ChevronDown, Lightbulb
} from 'lucide-react';
import { toast } from 'react-toastify';
import { streamChat } from '../utils/api';
import './ChatPage.css';

const SUGGESTIONS = [
  "What career paths suit a Computer Science graduate?",
  "Review my resume and suggest improvements",
  "How do I transition from software engineer to product manager?",
  "What skills should I learn for Data Science in 2025?",
  "What's the salary range for a fresher software engineer in India?",
  "How do I prepare for a Google interview?",
  "Suggest job roles for someone good at communication and analysis",
  "What certifications boost a DevOps engineer's career?"
];

const INITIAL_MSG = {
  id: 'welcome',
  role: 'assistant',
  content: `👋 **Welcome to CareerAI!** I'm your personal AI career counselor.

I can help you with:
- 🎯 **Career path recommendations** tailored to your background
- 📄 **Resume analysis & feedback** to make yours stand out
- 💼 **Job role suggestions** matching your skills and interests
- 🗺️ **Career transition guidance** step by step
- 💰 **Salary insights** and industry trends
- 🎤 **Interview preparation** tips and mock questions

**What would you like to explore today?**`
};

export default function ChatPage() {
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const abortRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    setInput('');
    setShowSuggestions(false);
    setLoading(true);
    abortRef.current = false;

    const userMsg = { id: Date.now(), role: 'user', content: userText };
    const aiId = Date.now() + 1;
    const aiMsg = { id: aiId, role: 'assistant', content: '', streaming: true };

    setMessages(prev => [...prev, userMsg, aiMsg]);

    const history = [...messages, userMsg]
      .filter(m => m.role !== 'system')
      .map(m => ({ role: m.role, content: m.content }));

    let fullText = '';

    await streamChat(
      history,
      (chunk) => {
        if (abortRef.current) return;
        fullText += chunk;
        setMessages(prev =>
          prev.map(m => m.id === aiId ? { ...m, content: fullText } : m)
        );
      },
      () => {
        setMessages(prev =>
          prev.map(m => m.id === aiId ? { ...m, streaming: false } : m)
        );
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setMessages(prev =>
          prev.map(m => m.id === aiId
            ? { ...m, content: '⚠️ Sorry, I encountered an error. Please check that the backend server is running and your API key is configured.', streaming: false }
            : m)
        );
        setLoading(false);
        toast.error('Failed to get AI response');
      }
    );
  }, [input, loading, messages]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyMessage = async (id, content) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success('Copied!');
  };

  const clearChat = () => {
    setMessages([INITIAL_MSG]);
    setShowSuggestions(true);
  };

  const autoResize = (e) => {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  return (
    <div className="chat-page">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="chat-avatar">
            <Brain size={20} />
          </div>
          <div>
            <h2>CareerAI Assistant</h2>
            <div className="chat-status">
              <span className="status-dot" />
              <span>Online — Ready to assist you</span>
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={clearChat} title="Clear chat">
          <Trash2 size={15} />
          Clear
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message message-${msg.role} fade-in`}>
            <div className="message-avatar">
              {msg.role === 'assistant'
                ? <Brain size={16} />
                : <User size={16} />
              }
            </div>
            <div className="message-body">
              <div className="message-content">
                {msg.role === 'assistant' ? (
                  <div className="markdown-content">
                    <ReactMarkdown>{msg.content || ''}</ReactMarkdown>
                    {msg.streaming && (
                      <span className="streaming-cursor" />
                    )}
                  </div>
                ) : (
                  <p>{msg.content}</p>
                )}
              </div>
              {msg.role === 'assistant' && !msg.streaming && msg.id !== 'welcome' && (
                <button
                  className="message-copy"
                  onClick={() => copyMessage(msg.id, msg.content)}
                  title="Copy response"
                >
                  {copiedId === msg.id ? <Check size={13} /> : <Copy size={13} />}
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && messages[messages.length - 1]?.streaming && (
          <div className="typing-indicator">
            <Brain size={14} />
            <div className="loading-dots">
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {showSuggestions && (
        <div className="chat-suggestions">
          <div className="suggestions-header">
            <Lightbulb size={14} />
            <span>Try asking...</span>
            <button onClick={() => setShowSuggestions(false)} className="suggestions-close">
              <ChevronDown size={14} />
            </button>
          </div>
          <div className="suggestions-grid">
            {SUGGESTIONS.map((s, i) => (
              <button key={i} className="suggestion-chip" onClick={() => sendMessage(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-wrap">
          {!showSuggestions && (
            <button className="btn-suggestions" onClick={() => setShowSuggestions(true)} title="Show suggestions">
              <Sparkles size={16} />
            </button>
          )}
          <textarea
            ref={textareaRef}
            className="chat-input"
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(e); }}
            onKeyDown={handleKeyDown}
            placeholder="Ask about careers, resume tips, job roles..."
            rows={1}
            disabled={loading}
          />
          <button
            className={`chat-send-btn ${input.trim() ? 'active' : ''}`}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            {loading ? <RefreshCw size={18} className="spin" /> : <Send size={18} />}
          </button>
        </div>
        <p className="chat-disclaimer">
          AI responses are for guidance only. Always verify with industry professionals.
        </p>
      </div>
    </div>
  );
}
