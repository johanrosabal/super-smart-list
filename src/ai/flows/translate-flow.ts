'use server';
/**
 * @fileOverview Flow de Genkit para traducción bidireccional (español <-> inglés).
 * Optimizado para nombres de productos y categorías de supermercado.
 * Incluye manejo de errores para límites de cuota (429).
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
 * Definición del flujo de traducción en Genkit utilizando Gemini.
 */
const translateFlow = ai.defineFlow(
  {
    name: 'translateFlow',
    inputSchema: TranslateInputSchema,
    outputSchema: TranslateOutputSchema,
  },
  async (input) => {
    const targetLanguageName = input.targetLang === 'en' ? 'inglés' : 'español';
    const sourceLanguageName = input.targetLang === 'en' ? 'español' : 'inglés';

    try {
      const { output } = await ai.generate({
        prompt: `Actúa como un traductor experto. Traduce el siguiente texto del ${sourceLanguageName} al ${targetLanguageName} de manera natural y precisa, optimizada para nombres de productos de supermercado: "${input.text}"`,
        output: { schema: TranslateOutputSchema }
      });
      
      if (!output) {
        throw new Error('No se pudo generar la traducción.');
      }
      
      return output;
    } catch (error: any) {
      // Si hay error de cuota (429), devolvemos el texto original para no romper el flujo del usuario
      if (error.message?.includes('429')) {
        console.warn('Límite de cuota de IA alcanzado. Devolviendo texto original.');
        return { translatedText: input.text };
      }
      throw error;
    }
  }
);
