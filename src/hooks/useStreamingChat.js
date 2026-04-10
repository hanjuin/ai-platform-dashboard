import { useState, useCallback } from "react";

// Stream endpoint returns plain text/plain — use fetch + ReadableStream, NOT EventSource
export function useStreamingChat() {
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const sendMessage = useCallback(async (sessionId, message) => {
    setContent("");
    setIsStreaming(true);

    const res = await fetch(`/conversation/${sessionId}/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Conversation endpoints require NO auth token
      body: JSON.stringify({ message }),
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setContent(accumulated);
      }
    } finally {
      setIsStreaming(false);
    }

    return accumulated;
  }, []);

  return { content, isStreaming, sendMessage, setContent };
}
