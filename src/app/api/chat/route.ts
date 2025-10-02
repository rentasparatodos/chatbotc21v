
import {
  contextualQuerying,
} from '@/ai/flows/contextual-querying';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question || typeof question !== 'string' || !question.trim()) {
      return NextResponse.json(
        { answer: 'No puedo leer tu mente. ¡Por favor haz una pregunta!' },
        { status: 400 }
      );
    }
    
    const result = await contextualQuerying({ question });
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { answer: 'Lo siento, encontré un error en el servidor. Inténtalo de nuevo.' },
      { status: 500 }
    );
  }
}
