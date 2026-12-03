// src/features/posts/types.ts

export interface Chat {
  _id: string;
  user: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Generation {
  _id: string;
  user: string;
  account: string | null;
  prompt: string;
  content: string;
  mediaUrl: string | null;
  mediaType: string | null;
  tone: string;
  chat: string;
  status: string;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateChatResponse {
  success: boolean;
  status: string;
  data: {
    chat: Chat;
  };
}

export interface GenerateResponse {
  success: boolean;
  status: string;
  data: {
    generation: Generation;
  };
  message?: string;
}

export interface ChatPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ChatHistoryResponse {
  success: boolean;
  status: string;
  data: {
    chats: Chat[];
    pagination: ChatPagination;
  };
}

export interface ChatMessagesResponse {
  success: boolean;
  status: string;
  data: {
    count: number;
    messages: Generation[];
  };
}

export interface GeneratePayload {
  chatId: string;
  prompt: string;
  tone: string;
  generateImg: boolean;
}

export interface DeleteGenerationResponse {
  success: boolean;
  status: string;
  message: string;
  data: {
    generation: Generation;
  };
}