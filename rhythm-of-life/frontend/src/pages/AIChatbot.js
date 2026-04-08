import React, { useState, useRef, useEffect } from 'react';
import api from '../api';
import './AIChatbot.css';

export default function AIChatbot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I\'m your AI medical assistant. How can I help you today? Remember, I provide general health information — always consult a doctor for serious concerns.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    try {
      const { data } = await api.post('/chat/ai', { message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div className="chatbot-page">
      <h1 className="page-title">AI Medical Assistant</h1>
      <div className="chat-container card">
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`message ${m.role}`}>
              <div className="msg-avatar">{m.role === 'assistant' ? '🤖' : '👤'}</div>
              <div className="msg-bubble">{m.text}</div>
            </div>
          ))}
          {loading && (
            <div className="message assistant">
              <div className="msg-avatar">🤖</div>
              <div className="msg-bubble typing"><span></span><span></span><span></span></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder="Ask about symptoms, medications, health tips..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={2}
          />
          <button className="btn btn-primary send-btn" onClick={send} disabled={loading || !input.trim()}>
            Send
          </button>
        </div>
      </div>
      <p className="disclaimer">⚠️ This AI provides general health information only. Always consult a qualified doctor for medical advice.</p>
    </div>
  );
}
