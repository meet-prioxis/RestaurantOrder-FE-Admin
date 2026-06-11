import { useState, useEffect } from 'react';
import { getChatHistory } from '../api/chatbot';

export default function ChatbotPanel({ sessionId }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!sessionId) return;
    getChatHistory(sessionId).then((res) => setMessages(res.data)).catch(() => {});
  }, [sessionId]);

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm max-h-96 overflow-y-auto">
      {messages.length === 0 && <p className="text-gray-400 text-center py-10">No chat history</p>}
      {messages.map((m, i) => (
        <div key={i} className={`mb-2 p-2 rounded text-sm ${m.role === 'user' ? 'bg-orange-50 ml-8' : 'bg-gray-50 mr-8'}`}>
          <span className="text-xs text-gray-400 block mb-1">{m.role}</span>
          {m.content || m.text}
        </div>
      ))}
    </div>
  );
}