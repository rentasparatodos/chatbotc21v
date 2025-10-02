
'use client';

import { Button } from '@/components/ui/button';
import { BotC21VenezuelaLogo } from '@/components/icons';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';

export default function WelcomePage() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await auth.signOut();
  };

  return (
    <div className="flex h-svh flex-col items-center justify-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-6 rounded-xl bg-card p-8 text-center shadow-lg md:p-12">
        <BotC21VenezuelaLogo className="size-16 text-primary" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Bienvenido a Bot C21 Venezuela
          </h1>
          <p className="max-w-md text-muted-foreground">
            {user
              ? `Hola, ${user.email}. Estás listo para chatear.`
              : 'Tu asistente para responder por preguntas sobre Century 21 Venezuela y su oferta inmobiliaria'}
          </p>
        </div>
        {user ? (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/chat">Comenzar a Chatear</Link>
            </Button>
            <Button onClick={handleSignOut} size="lg" variant="outline">
              Cerrar Sesión
            </Button>
             {isAdmin && (
              <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto">
                <Link href="/admin/dashboard">
                  <Shield className="mr-2" />
                  Dashboard
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="flex gap-4">
            <Button asChild size="lg">
              <Link href="/login">Iniciar Sesión</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/signup">Registrarse</Link>
            </Button>
          </div>
        )}
      </div>
      <footer className="absolute bottom-4 text-sm text-muted-foreground">
        Desarrollado con IA de Google | Powered by S&S Dynamics
      </footer>
    </div>
  );
}
