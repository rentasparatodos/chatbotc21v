
'use client';

import { BotC21VenezuelaLogo } from '@/components/icons';
import { type Message } from '@/lib/types';
import React, { useEffect, useState } from 'react';
import { ChatMessages } from './chat-messages';
import { ChatInput } from './chat-input';
import { Button } from '@/components/ui/button';
import { Home, LogOut, UserCheck, UserX } from 'lucide-react';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/use-auth';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { type ContextualQueryingOutput } from '@/ai/flows/contextual-querying';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';

export function ChatLayout() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiResponding, setIsAiResponding] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    if (user) {
      const messagesRef = collection(db, 'users', user.uid, 'messages');
      const q = query(messagesRef, orderBy('createdAt', 'asc'));

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const newMessages: Message[] = [];
        querySnapshot.forEach((doc) => {
          newMessages.push({ id: doc.id, ...doc.data() } as Message);
        });
        setMessages(newMessages);
      });

      // Cleanup subscription on unmount
      return () => unsubscribe();
    }
  }, [user]);

  const handleSendMessage = async (question: string) => {
    if (!question.trim() || isAiResponding || !user) return;
    
    const messagesRef = collection(db, 'users', user.uid, 'messages');

    const newUserMessage: Omit<Message, 'id'> = {
      role: 'user',
      content: question,
      createdAt: serverTimestamp(),
    };
    
    await addDoc(messagesRef, newUserMessage);

    setIsAiResponding(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error('La respuesta de la red no fue correcta');
      }

      const result: ContextualQueryingOutput = await response.json();

      const newAiMessage: Omit<Message, 'id'> = {
        role: 'assistant',
        content: result.answer,
        createdAt: serverTimestamp(),
      };
      await addDoc(messagesRef, newAiMessage);

    } catch (error) {
       console.error(error);
       const errorMessage: Omit<Message, 'id'> = {
         role: 'assistant',
         content: 'Lo siento, encontré un error. Inténtalo de nuevo.',
         createdAt: serverTimestamp(),
       };
       await addDoc(messagesRef, errorMessage);
    } finally {
        setIsAiResponding(false);
    }
  };

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/');
  };
  
  if (loading || !user) {
    // Render a loading state or null while checking auth
    return null;
  }

  return (
    <div className="flex h-svh flex-col">
      <header className="flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
          <BotC21VenezuelaLogo className="size-6" />
          <h1 className="text-lg font-semibold">Bot C21 Venezuela</h1>
        </div>
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {user ? (
                <>
                  <UserCheck className="size-4 text-green-500" />
                  <span>Autenticado</span>
                </>
              ) : (
                <>
                  <UserX className="size-4 text-red-500" />
                  <span>No autenticado</span>
                </>
              )}
            </div>
            <TooltipProvider>
              {user && (
                 <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={handleSignOut}>
                          <LogOut className="size-5" />
                          <span className="sr-only">Cerrar Sesión</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Cerrar Sesión</p>
                    </TooltipContent>
                  </Tooltip>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" asChild>
                    <Link href="/">
                      <Home className="size-5" />
                      <span className="sr-only">Ir a la página de inicio</span>
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Ir a la página de inicio</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
        </div>
      </header>
      <main className="flex-1 overflow-hidden">
        <ChatMessages messages={messages} isAiResponding={isAiResponding} />
      </main>
      <footer className="border-t bg-background/95 p-4 backdrop-blur-sm md:p-6">
        <div className="mx-auto max-w-2xl">
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isAiResponding}
          />
        </div>
      </footer>
    </div>
  );
}
