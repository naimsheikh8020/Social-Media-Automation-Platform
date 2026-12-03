// src/features/posts/hooks.ts
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createChat,
  generatePost,
  getChats,
  getChatMessages,
  deleteGeneration,
  deleteChat
} from "./api";
import type { GeneratePayload } from "./types";

// ---- Queries ----

// Get all chats (sidebar)
export const useChats = (page: number, limit = 10) =>
  useQuery({
    queryKey: ["chats", page, limit],
    queryFn: () => getChats(page, limit),
    placeholderData: (previousData) => previousData,
  });

// Get messages for a specific chat
export const useChatMessages = (chatId: string | null) =>
  useQuery({
    queryKey: ["chatMessages", chatId],
    queryFn: () => getChatMessages(chatId!),
    enabled: !!chatId,
  });

// ---- Mutations ----

// Create a new chat
export const useCreateChat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (prompt: string) => createChat(prompt),
    onSuccess: () => {
      // New chat should show up in the sidebar
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
};

// Generate a post (first message OR follow-up in an existing chat)
export const useGeneratePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GeneratePayload) => generatePost(payload),
    onSuccess: (_generation, variables) => {
      // Refresh the current chat's message list
      queryClient.invalidateQueries({
        queryKey: ["chatMessages", variables.chatId],
      });
      // Refresh the sidebar (updatedAt / title may have changed)
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
};

export const useInfiniteChats = (limit = 10) =>
  useInfiniteQuery({
    queryKey: ["chats", "infinite", limit],
    queryFn: ({ pageParam }) => getChats(pageParam, limit),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,
  });

// Delete a generated post
export const useDeleteGeneration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (generationId: string) => deleteGeneration(generationId),

    onSuccess: (deletedGeneration) => {
      // Refresh the deleted generation's chat messages
      queryClient.invalidateQueries({
        queryKey: ["chatMessages", deletedGeneration.chat],
      });

      // Refresh chat history
      queryClient.invalidateQueries({
        queryKey: ["chats"],
      });
    },
  });
};


export const useDeleteChat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (chatId: string) => deleteChat(chatId),

    onSuccess: (_data, chatId) => {
      // Remove deleted chat messages from the cache
      queryClient.removeQueries({
        queryKey: ["chatMessages", chatId],
      });

      // Refresh sidebar
      queryClient.invalidateQueries({
        queryKey: ["chats"],
      });
    },
  });
};