import { useState } from "react";
import api from "../services/api";

function ChatBot({ context = "" }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi! Ask me about careers, ATS tips, or interview prep." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const data = await api.chat({ message: userMsg, context });
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "bot", text: err.message }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`chatbot ${open ? "open" : ""}`}>
      <button
        type="button"
        className="chatbot-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Toggle chat"
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="chatbot-panel card">
          <h4>Career Assistant</h4>
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <p key={i} className={`chat-msg ${msg.role}`}>{msg.text}</p>
            ))}
            {loading && <p className="chat-msg bot">Thinking...</p>}
          </div>
          <form onSubmit={send} className="chat-form">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              disabled={loading}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ChatBot;
