'use server';
/**
 * @fileOverview Flow de traducción utilizando un endpoint de API externo.
 * Proporciona traducción bidireccional mediante una petición GET.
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
 */
const translateFlow = ai.defineFlow(
  {
    name: 'translateFlow',
    inputSchema: TranslateInputSchema,
    outputSchema: TranslateOutputSchema,
  },
  async (input) => {
    try {
      // Construimos la URL con los parámetros necesarios
      const url = new URL('https://api-krdy3op4ma-uc.a.run.app/translate');
      url.searchParams.append('text', input.text);
      // Añadimos una sugerencia de idioma de destino (asumiendo que la API puede aceptarlo como 'to' o 'target')
      url.searchParams.append('to', input.targetLang);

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
      
      // Extraemos el texto traducido. Probamos campos comunes en este tipo de microservicios.
      // Si el servicio devuelve directamente el string o un objeto con campos específicos:
      const translatedText = data.translation || data.translatedText || data.text || (typeof data === 'string' ? data : input.text);

      return { translatedText };
    } catch (error: any) {
      console.error('Error en traducción con API externa:', error);
      // Si hay un error, devolvemos el texto original para no romper la experiencia del usuario
      return { translatedText: input.text };
    }
  }
);
