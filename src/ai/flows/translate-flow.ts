'use server';
/**
 * @fileOverview Flow de Genkit para traducción automática de español a inglés.
 * Proporciona una alternativa robusta y rápida al scraping web.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranslateInputSchema = z.object({
  text: z.string().describe('El texto en español que se desea traducir.'),
});
export type TranslateInput = z.infer<typeof TranslateInputSchema>;

const TranslateOutputSchema = z.object({
  translatedText: z.string().describe('El texto traducido al inglés.'),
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
    const { output } = await ai.generate({
      prompt: `Actúa como un traductor experto. Traduce el siguiente texto del español al inglés de manera natural y precisa, optimizada para nombres de productos de supermercado: "${input.text}"`,
      output: { schema: TranslateOutputSchema }
    });
    
    if (!output) {
      throw new Error('No se pudo generar la traducción.');
    }
    
    return output;
  }
);
