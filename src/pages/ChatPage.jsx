import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useStreamingChat } from "../hooks/useStreamingChat";
import { createSession, getSessionHistory } from "../api/conversation";

export default function ChatPage() {
  const { sessionId: urlSessionId } = useParams();
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState(urlSessionId ? parseInt(urlSessionId) : null);
  const [sessions, setSessions] = useState(() => JSON.parse(localStorage.getItem("chat_sessions") || "[]"));
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef();
  const { content, isStreaming, sendMessage, setContent } = useStreamingChat();

  // Create or restore session on mount
  useEffect(() => {
    if (!sessionId) {
      createSession().then((res) => {
        const id = res.data.session_id;
        setSessionId(id);
        navigate(`/chat/${id}`, { replace: true });
      });
    } else {
      getSessionHistory(sessionId).then((res) => {
        setMessages(res.data.map((m) => ({ role: m.role, content: m.content })));
      });
    }
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, content]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming || !sessionId) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);

    // Save session label (first message)
    if (messages.length === 0) {
      const label = userMsg.slice(0, 40);
      const updated = [{ sessionId, label }, ...sessions.filter((s) => s.sessionId !== sessionId)];
      setSessions(updated);
      localStorage.setItem("chat_sessions", JSON.stringify(updated));
    }

    const response = await sendMessage(sessionId, userMsg);
    setMessages((prev) => [...prev, { role: "assistant", content: response }]);
    setContent("");
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] max-w-4xl gap-6">
      {/* Sessions sidebar */}
      <div className="w-48 shrink-0">
        <button
          onClick={() => { navigate("/chat"); window.location.reload(); }}
          className="w-full mb-3 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-2"
        >
          + New chat
        </button>
        <div className="space-y-1">
          {sessions.map((s) => (
            <button
              key={s.sessionId}
              onClick={() => navigate(`/chat/${s.sessionId}`)}
              className={`w-full text-left text-xs px-3 py-2 rounded-lg truncate ${
                s.sessionId === sessionId ? "bg-indigo-100 text-indigo-700" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {s.label || `Session ${s.sessionId}`}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-xl px-4 py-3 rounded-xl text-sm whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200 text-gray-900"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {isStreaming && content && (
            <div className="flex justify-start">
              <div className="max-w-xl px-4 py-3 rounded-xl text-sm bg-white border border-gray-200 text-gray-900 whitespace-pre-wrap">
                {content}
                <span className="animate-pulse">▋</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2 pt-4 border-t border-gray-200">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask something…"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleSend}
            disabled={isStreaming || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
