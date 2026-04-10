import api from "./client";

export const listFlagged = (includeAnswered = false) =>
  api.get("/flagged-questions/", { params: { include_answered: includeAnswered } });

export const answerFlagged = (id, answer) =>
  api.post(`/flagged-questions/${id}/answer`, { answer });
