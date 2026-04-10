import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listFlagged, answerFlagged } from "../api/flagged";

function QuestionCard({ item, onAnswer }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-gray-900 font-medium">{item.question}</p>
        <span
          className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
            item.answered ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
          }`}
        >
          {item.answered ? "Answered" : "Pending"}
        </span>
      </div>
      <p className="text-xs text-gray-400">
        {new Date(item.created_at).toLocaleString()}
        {item.session_id && ` · Session ${item.session_id}`}
      </p>

      {item.answered && item.answer && (
        <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">{item.answer}</p>
      )}

      {!item.answered && (
        <>
          {open ? (
            <div className="space-y-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                placeholder="Write your answer…"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { onAnswer(item.id, text); setOpen(false); setText(""); }}
                  disabled={!text.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-1.5 text-xs disabled:opacity-50"
                >
                  Submit
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setOpen(true)}
              className="text-xs text-indigo-600 hover:underline"
            >
              Answer this question
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default function FlaggedQuestionsPage() {
  const qc = useQueryClient();
  const [includeAnswered, setIncludeAnswered] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["flagged", includeAnswered],
    queryFn: () => listFlagged(includeAnswered).then((r) => r.data),
  });

  const answer = useMutation({
    mutationFn: ({ id, text }) => answerFlagged(id, text),
    onSuccess: () => qc.invalidateQueries(["flagged"]),
  });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Flagged Questions</h2>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={includeAnswered}
            onChange={(e) => setIncludeAnswered(e.target.checked)}
            className="rounded"
          />
          Show answered
        </label>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : data?.length === 0 ? (
        <p className="text-sm text-gray-500">No flagged questions.</p>
      ) : (
        <div className="space-y-4">
          {data?.map((item) => (
            <QuestionCard
              key={item.id}
              item={item}
              onAnswer={(id, text) => answer.mutate({ id, text })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
