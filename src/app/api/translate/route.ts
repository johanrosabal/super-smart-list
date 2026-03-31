import { translateText } from '@/ai/flows/translate-flow';
import { NextResponse } from 'next/server';

/**
 * Endpoint de API para traducir texto de español a inglés.
 * POST /api/translate
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Se requiere el campo "text" de tipo string.' },
        { status: 400 }
      );
    }

    const result = await translateText({ text });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error en API de traducción:', error);
    return NextResponse.json(
      { error: 'Error interno al procesar la traducción.' },
      { status: 500 }
    );
  }
}
