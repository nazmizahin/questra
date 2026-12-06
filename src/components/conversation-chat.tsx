
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Conversation = {
  id: string;
  questId: string;
  questTitle: string;
  posterId: string;
  applicantId: string;
  otherParticipantId: string;
  otherParticipantName: string;
  status: "active" | "cancelled" | "completed";
  questStatus: string;
  applicationStatus: string;
};

type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: number;
  readAt: number | null;
};

type ConversationResponse = {
  conversation?: Conversation;
  messages?: Message[];
  canSend?: boolean;
  error?: string;
};

type SendResponse = {
  sentMessage?: Message;
  error?: string;
};

type ConversationChatProps = {
  conversationId: string;
  currentUserId: string;
};

export default function ConversationChat({
  conversationId,
  currentUserId,
}: ConversationChatProps) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [canSend, setCanSend] = useState(false);
  const [messageBody, setMessageBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sendError, setSendError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversation = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/conversations/${encodeURIComponent(conversationId)}`,
        { cache: "no-store" }
      );

      const data = (await response.json()) as ConversationResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to load this conversation.");
      }

      if (!data.conversation) {
        throw new Error("Conversation details were not returned.");
      }

      setConversation(data.conversation);
      setMessages(data.messages || []);
      setCanSend(data.canSend === true);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the conversation."
      );
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    void loadConversation();
  }, [loadConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedMessage = messageBody.trim();

    if (!trimmedMessage || sending || !canSend) return;

    setSending(true);
    setSendError("");

    try {
      const response = await fetch(
        `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ body: trimmedMessage }),
        }
      );

      const data = (await response.json()) as SendResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to send your message.");
      }

      if (!data.sentMessage) {
        throw new Error("The sent message was not returned.");
      }

      setMessages((current) => [...current, data.sentMessage!]);
      setMessageBody("");
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your message."
      );
    } finally {
      setSending(false);
    }
  }

  function formatMessageTime(timestamp: number) {
    return new Date(timestamp).toLocaleString([], {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
        <p className="text-sm text-gray-500">Loading conversation...</p>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
        <h2 className="text-lg font-bold text-[#192b20]">
          Unable to open conversation
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error || "Conversation not found."}
        </p>

        <a
          href="/messages"
          className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20]"
        >
          Back to Messages
        </a>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#edf5df] text-lg font-black text-[#527b24]">
            {conversation.otherParticipantName?.trim().charAt(0).toUpperCase() ||
              "S"}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-[#192b20]">
              {conversation.otherParticipantName}
            </h2>

            <p className="mt-1 truncate text-xs text-gray-500">
              {conversation.questTitle}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
              conversation.status === "active"
                ? "bg-[#eff8e3] text-[#527b24]"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {conversation.status}
          </span>
        </div>
      </div>

      <div className="flex min-h-[420px] max-h-[600px] flex-col gap-4 overflow-y-auto bg-[#f9faf7] px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="my-auto text-center">
            <div className="text-3xl">💬</div>

            <p className="mt-3 text-sm font-semibold text-[#192b20]">
              Start your conversation
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Send a message to discuss this SideQuest.
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.senderId === currentUserId;

            return (
              <div
                key={message.id}
                className={`flex ${
                  isOwnMessage ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                    isOwnMessage
                      ? "rounded-br-md bg-[#c5f36b] text-[#192b20]"
                      : "rounded-bl-md border border-gray-100 bg-white text-[#192b20]"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-sm leading-6">
                    {message.body}
                  </p>

                  <p
                    className={`mt-2 text-[10px] ${
                      isOwnMessage ? "text-[#526d2c]" : "text-gray-400"
                    }`}
                  >
                    {formatMessageTime(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}

        <div ref={bottomRef} />
      </div>

      {canSend ? (
        <div className="border-t border-gray-100 bg-white p-4 sm:p-5">
          {sendError && (
            <p className="mb-3 text-xs font-medium text-red-600">
              {sendError}
            </p>
          )}

          <form onSubmit={handleSendMessage} className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <textarea
                value={messageBody}
                onChange={(event) => setMessageBody(event.target.value)}
                placeholder="Write a message..."
                rows={2}
                maxLength={2000}
                disabled={sending}
                className="w-full resize-none rounded-xl border border-gray-200 bg-[#f9faf7] px-4 py-3 text-sm text-[#192b20] outline-none transition placeholder:text-gray-400 focus:border-[#a5d957] focus:ring-2 focus:ring-[#c5f36b]/30 disabled:opacity-60"
              />

              <p className="mt-1 text-right text-[10px] text-gray-400">
                {messageBody.length}/2000
              </p>
            </div>

            <button
              type="submit"
              disabled={!messageBody.trim() || sending}
              className="shrink-0 rounded-xl bg-[#c5f36b] px-5 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </form>
        </div>
      ) : (
        <div className="border-t border-gray-100 bg-[#fafbf8] px-5 py-5 text-center">
          <p className="text-sm font-semibold text-gray-500">
            This conversation is read-only.
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {conversation.status === "cancelled"
              ? "The accepted application was cancelled."
              : "This SideQuest is no longer accepting messages."}
          </p>
        </div>
      )}
    </div>
  );
}