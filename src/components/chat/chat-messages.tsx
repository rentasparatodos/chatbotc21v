
'use client';

import { type Message } from '@/lib/types';
import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './chat-message';
import { AnimatePresence, motion } from 'framer-motion';

interface ChatMessagesProps {
  messages: Message[];
  isAiResponding: boolean;
}

const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="flex items-center gap-2"
  >
    <div className="size-2 animate-pulse rounded-full bg-primary [animation-delay:-0.3s]" />
    <div className="size-2 animate-pulse rounded-full bg-primary [animation-delay:-0.15s]" />
    <div className="size-2 animate-pulse rounded-full bg-primary" />
  </motion.div>
);

export function ChatMessages({ messages, isAiResponding }: ChatMessagesProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages, isAiResponding]);

  return (
    <ScrollArea className="h-full" ref={scrollAreaRef} viewportRef={viewportRef}>
      <div className="p-4 md:p-6">
        {messages.length === 0 ? (
          <div className="flex h-[calc(100svh-14rem)] items-center justify-center">
            <p className="text-center text-muted-foreground">
              Aún no hay mensajes.
              <br />
              Escribe una pregunta a continuación para iniciar la conversación.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isAiResponding && (
              <ChatMessage
                message={{
                  id: 'typing',
                  role: 'assistant',
                  content: 'typing',
                }}
                content={<TypingIndicator />}
              />
            )}
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
