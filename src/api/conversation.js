import api from "./client";

export const createSession = () =>
  api.post("/conversation/chat/sessions/");

export const getSessionHistory = (sessionId) =>
  api.get(`/conversation/chat/${sessionId}/`);
