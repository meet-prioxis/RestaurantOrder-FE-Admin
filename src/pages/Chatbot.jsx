import { useState, useRef, useEffect } from 'react';
import { sendManagerMessage } from '../api/chatbot';
import { Send } from 'lucide-react';

const SUGGESTIONS = [
  'Best selling today',
  'Occupied tables',
  'Pending payments',
  'Revenue today',
  'Tables waiting 30+ min',
];

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text) => {
    const message = text || input.trim();
    if (!message) return;

    setMessages((prev) => [...prev, { role: 'user', content: message, timestamp: new Date() }]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendManagerMessage(message);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.message, timestamp: new Date(res.data.timestamp || Date.now()) }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'I am unable to answer right now. Please try again later.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <h1 className="text-2xl font-bold mb-4 text-stone-800">AI Assistant</h1>

      {/* Messages area */}
      <div className="flex-1 bg-surface-card rounded-xl shadow-sm border border-stone-100 p-4 overflow-y-auto mb-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-stone-400">
            <p className="text-lg mb-4">Ask me anything about restaurant operations</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => handleSend(s)} className="px-3 py-2 bg-brand-50 text-brand-700 rounded-full text-sm hover:bg-brand-100 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] px-4 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-brand-500 text-white rounded-br-sm' : 'bg-stone-100 text-stone-800 rounded-bl-sm'}`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
              <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-brand-200' : 'text-stone-400'}`}>
                {new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-stone-100 px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions */}
      {messages.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => handleSend(s)} disabled={loading} className="px-3 py-1 bg-brand-50 text-brand-600 rounded-full text-xs hover:bg-brand-100 transition-colors disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="flex gap-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about operations, sales, tables..."
          disabled={loading}
          className="flex-1 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent disabled:opacity-50 bg-white"
        />
        <button onClick={() => handleSend()} disabled={loading || !input.trim()} className="bg-brand-500 text-white px-5 py-3 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50 shadow-sm">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}