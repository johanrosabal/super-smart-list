'use server';
/**
 * @fileOverview Flow de traducción utilizando un endpoint de API externo.
 * Proporciona traducción bidireccional (español <-> inglés) mediante una petición GET.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranslateInputSchema = z.object({
  text: z.string().describe('El texto que se desea traducir.'),
  targetLang: z.enum(['en', 'es']).optional().default('en').describe('El idioma al que se desea traducir ("en" para inglés, "es" para español).'),
});
export type TranslateInput = z.infer<typeof TranslateInputSchema>;

const TranslateOutputSchema = z.object({
  translatedText: z.string().describe('El texto traducido.'),
});
export type TranslateOutput = z.infer<typeof TranslateOutputSchema>;

/**
 * Función que envuelve el flujo de traducción para ser llamada desde el servidor.
 */
export async function translateText(input: TranslateInput): Promise<TranslateOutput> {
  return translateFlow(input);
}

/**
 * Definición del flujo de traducción en Genkit utilizando una API externa.
 * Se configura para realizar traducciones bidireccionales según el targetLang.
 */
const translateFlow = ai.defineFlow(
  {
    name: 'translateFlow',
    inputSchema: TranslateInputSchema,
    outputSchema: TranslateOutputSchema,
  },
  async (input) => {
    try {
      const targetLang = input.targetLang;
      const fromLang = targetLang === 'en' ? 'es' : 'en';
      
      // Construimos la URL con los parámetros exactos solicitados por el usuario
      const url = new URL('https://api-krdy3op4ma-uc.a.run.app/translate');
      url.searchParams.append('text', input.text);
      url.searchParams.append('from', fromLang);
      url.searchParams.append('to', targetLang);
      url.searchParams.append('timeout', '30');

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error en la API externa: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Extraemos el texto traducido del campo "translatedText" según el formato de la API
      const translatedText = data.translatedText || data.translation || data.text || (typeof data === 'string' ? data : input.text);

      return { translatedText };
    } catch (error: any) {
      console.error('Error en traducción con API externa:', error);
      // En caso de error, devolvemos el texto original para no interrumpir el flujo del usuario
      return { translatedText: input.text };
    }
  }
);
