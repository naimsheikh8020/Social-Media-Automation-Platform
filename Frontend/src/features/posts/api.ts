import apiClient from "../../lib/apiClient";
import type {
  CreateChatResponse,
  GeneratePayload,
  GenerateResponse,
  ChatHistoryResponse,
  ChatMessagesResponse,
  DeleteGenerationResponse,
} from "./types";

export const createChat = async (prompt: string) => {
  const response = await apiClient.post<CreateChatResponse>(
    "/api/posts/chat",
    { prompt }
  );
  return response.data.data.chat;
};

export const generatePost = async (payload: GeneratePayload) => {
  const response = await apiClient.post<GenerateResponse>(
    "/api/posts/generate",
    payload
  );
  return response.data.data.generation;
};

export const getChats = async (page = 1, limit = 10) => {
  const response = await apiClient.get<ChatHistoryResponse>(
    "/api/posts/chat",
    {
      params: { page, limit },
    }
  );

  return response.data.data;
};

export const getChatMessages = async (chatId: string) => {
  const response = await apiClient.get<ChatMessagesResponse>(
    `/api/posts/chat/${chatId}/messages`
  );
  return response.data.data.messages;
};

// Delete a generated post
export const deleteGeneration = async (generationId: string) => {
  const response = await apiClient.delete<DeleteGenerationResponse>(
    `/api/posts/generations/${generationId}`
  );

  return response.data.data.generation;
};

export const deleteChat = async (chatId: string) => {
  await apiClient.delete(`/api/posts/chat/${chatId}`);
};