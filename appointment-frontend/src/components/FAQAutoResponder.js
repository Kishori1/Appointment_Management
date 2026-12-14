import React, { useState } from "react";
import { MessageCircleQuestion, Send, X } from "lucide-react";
import api from "../api/client";

const QUICK_QUESTIONS = [
  "How do I book an appointment?",
  "What is the cancellation policy?",
  "How do I reschedule my appointment?",
];

const FAQAutoResponder = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const askQuestion = async (qText) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    try {
      const res = await api.post("/faq/get-answer", { question: trimmed });
      setAnswer(res.data.answer);
    } catch {
      setAnswer("Sorry, we couldn't fetch an answer at the moment.");
    }
  };

  return (
    <div className="faq-chat-widget">
      <button
        className="faq-toggle-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Help & FAQ"
      >
        {isOpen ? <X size={22} /> : <MessageCircleQuestion size={24} />}
      </button>

      {isOpen && (
        <div className="faq-box">
          <div className="faq-header">
            <h4>CarePulse Assistant</h4>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
              aria-label="Close FAQ"
            >
              <X size={18} />
            </button>
          </div>

          <div className="faq-content">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {QUICK_QUESTIONS.map((q) => (
                <button key={q} className="faq-chip" onClick={() => askQuestion(q)}>
                  {q}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <input
                className="input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && askQuestion(question)}
                placeholder="Ask a question..."
              />
              <button className="btn btn-primary btn-sm" onClick={() => askQuestion(question)}>
                <Send size={14} />
              </button>
            </div>

            {answer && (
              <div
                style={{
                  background: "var(--surface-subtle)",
                  padding: 12,
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.88rem",
                }}
              >
                {answer}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FAQAutoResponder;
