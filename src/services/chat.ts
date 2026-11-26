import { api } from "./api";
import type { Conversation } from "../types";

export async function sendChat(repositoryId: number, message: string, conversationId?: number) {
  return (await api.post(`/api/repositories/${repositoryId}/chat`, { message, conversation_id: conversationId })).data;
}

export async function listConversations(): Promise<Conversation[]> {
  return (await api.get("/api/conversations")).data;
}

export async function getConversation(id: number): Promise<Conversation> {
  return (await api.get(`/api/conversations/${id}`)).data;
}
