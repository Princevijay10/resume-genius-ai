import React, { useState, useRef, useEffect } from "react";
import { FiMessageSquare, FiX, FiSend, FiZap } from "react-icons/fi";
import api from "../services/api";

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me about careers, ATS resume tips, or interview prep.",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    const updatedMessages = [...messages, { role: "user", text: question }];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await api.chat({ message: question });
      const reply =
        res?.reply ||
        res?.response ||
        res?.message ||
        "Focus on quantifiable project results and role-specific keywords to boost your ATS score.";
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I can help you optimize resume bullet points, check ATS keywords, or prepare interview answers. Try asking about a specific role!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "22px",
        right: "22px",
        zIndex: 9999,
        fontFamily: "inherit",
      }}
    >
      {isOpen ? (
        <div
          style={{
            width: "340px",
            maxWidth: "calc(100vw - 32px)",
            height: "430px",
            background: "var(--bg-card, #ffffff)",
            border: "1px solid var(--border-color, #e2e8f0)",
            borderRadius: "16px",
            boxShadow: "0 14px 36px rgba(15, 23, 42, 0.18)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: "var(--primary, #0b3b36)",
              color: "#ffffff",
              padding: "13px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FiZap />
              <div>
                <strong style={{ fontSize: "0.92rem", display: "block", lineHeight: 1.2 }}>
                  Career Assistant
                </strong>
                <span style={{ fontSize: "0.7rem", opacity: 0.85 }}>
                  AI Resume & Interview Coach
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Career Assistant"
              style={{
                background: "rgba(255, 255, 255, 0.14)",
                border: "none",
                color: "#ffffff",
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <FiX />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              padding: "14px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              background: "var(--bg-main, #f8fafc)",
            }}
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                  background:
                    msg.role === "user"
                      ? "var(--primary, #0b3b36)"
                      : "var(--bg-card, #ffffff)",
                  color: msg.role === "user" ? "#ffffff" : "var(--text-main, #0f172a)",
                  border:
                    msg.role === "user"
                      ? "none"
                      : "1px solid var(--border-color, #e2e8f0)",
                  padding: "9px 12px",
                  borderRadius:
                    msg.role === "user"
                      ? "12px 12px 2px 12px"
                      : "12px 12px 12px 2px",
                  fontSize: "0.82rem",
                  lineHeight: 1.45,
                  maxWidth: "85%",
                  whiteSpace: "pre-wrap",
                }}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div
                style={{
                  alignSelf: "flex-start",
                  fontSize: "0.78rem",
                  color: "var(--text-muted, #64748b)",
                  padding: "4px 8px",
                }}
              >
                Thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            style={{
              display: "flex",
              gap: "8px",
              padding: "10px 12px",
              borderTop: "1px solid var(--border-color, #e2e8f0)",
              background: "var(--bg-card, #ffffff)",
            }}
          >
            <input
              type="text"
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: "9px 12px",
                borderRadius: "9px",
                border: "1px solid var(--border-color, #cbd5e1)",
                background: "var(--bg-main, #f8fafc)",
                color: "var(--text-main, #0f172a)",
                fontSize: "0.82rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                padding: "0 13px",
                borderRadius: "9px",
                border: "none",
                background: "var(--primary, #0b3b36)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                opacity: loading || !input.trim() ? 0.6 : 1,
              }}
            >
              <FiSend />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          title="Open AI Career Assistant"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 16px",
            borderRadius: "999px",
            border: "none",
            background: "var(--primary, #0b3b36)",
            color: "#ffffff",
            fontSize: "0.84rem",
            fontWeight: 700,
            boxShadow: "0 8px 22px rgba(11, 59, 54, 0.32)",
            cursor: "pointer",
          }}
        >
          <FiMessageSquare style={{ fontSize: "1.05rem" }} />
          <span>Career AI</span>
        </button>
      )}
    </div>
  );
};

export default ChatBot;