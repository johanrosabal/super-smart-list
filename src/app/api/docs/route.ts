import { NextResponse } from 'next/server';

/**
 * Endpoint que sirve la especificación OpenAPI (Swagger) de la API.
 * GET /api/docs
 */
export async function GET() {
  const spec = {
    openapi: '3.0.0',
    info: {
      title: 'Super Smart List API',
      description: 'Documentación de los servicios inteligentes de la aplicación.',
      version: '1.0.0',
    },
    paths: {
      '/api/translate': {
        post: {
          summary: 'Traduce texto de español a inglés',
          description: 'Servicio de traducción bidireccional conectado a un endpoint externo de alto rendimiento.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    text: {
                      type: 'string',
                      description: 'Texto a traducir',
                    },
                    targetLang: {
                      type: 'string',
                      enum: ['en', 'es'],
                      description: 'Idioma de destino (en o es)',
                    }
                  },
                  required: ['text'],
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Traducción exitosa',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      translatedText: {
                        type: 'string',
                        description: 'Texto traducido',
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Petición inválida',
            },
            500: {
              description: 'Error interno del servidor',
            },
          },
        },
      },
    },
  };

  return NextResponse.json(spec);
}
