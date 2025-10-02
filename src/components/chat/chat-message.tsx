'use client';

import { BotIcon, User } from 'lucide-react';
import { type Message } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MarkdownDisplay } from '@/components/markdown-display';

interface ChatMessageProps {
  message: Message;
  content?: React.ReactNode;
}

export function ChatMessage({ message, content }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={cn(
        'flex items-start gap-4',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <Avatar
        className={cn(
          'size-8 shrink-0',
          isUser ? 'bg-primary' : 'bg-muted'
        )}
      >
        <AvatarFallback
          className={cn(
            'bg-transparent text-white',
            isUser ? 'text-primary-foreground' : 'text-muted-foreground'
          )}
        >
          {isUser ? <User className="size-5" /> : <BotIcon className="size-5" />}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          'relative max-w-[80%] rounded-xl px-4 py-3',
          isUser
            ? 'rounded-br-none bg-primary text-primary-foreground'
            : 'rounded-bl-none bg-card'
        )}
      >
        {content || <MarkdownDisplay content={message.content} />}
      </div>
    </div>
  );
}
