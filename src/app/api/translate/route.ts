import { translateText } from '@/ai/flows/translate-flow';
import { NextResponse } from 'next/server';

/**
 * Endpoint de API para traducir texto (español <-> inglés).
 * POST /api/translate
 * Body: { "text": "...", "targetLang": "en" | "es" }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, targetLang = 'en' } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Se requiere el campo "text" de tipo string.' },
        { status: 400 }
      );
    }

    const result = await translateText({ text, targetLang });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error en API de traducción:', error);
    return NextResponse.json(
      { error: 'Error interno al procesar la traducción.' },
      { status: 500 }
    );
  }
}
