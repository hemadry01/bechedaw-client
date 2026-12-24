export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt?: number;
};

/** Response envelope returned by the backend customer-support API. */
export type ChatApiPayload = {
  success?: boolean;
  message?: string;
  error?: string;
  data?: {
    reply?: string;
  };
};
