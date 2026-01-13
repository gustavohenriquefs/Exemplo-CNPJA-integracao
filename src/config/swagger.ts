import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './index';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'API de Consulta CNPJ',
    version: '1.0.0',
    description: `
API REST para consulta de informações de empresas brasileiras através da API CNPJA.

## Recursos

- ✅ Consulta de dados empresariais por CNPJ
- ✅ Cache Redis para otimização de performance
- ✅ Rate limiting para proteção contra abuse
- ✅ Validação automática de CNPJs
- ✅ Tratamento robusto de erros

## Autenticação

A API requer uma chave de API da CNPJA configurada no servidor.
    `.trim(),
    contact: {
      name: 'API Support',
      email: 'support@example.com',
    },
    license: {
      name: 'ISC',
    },
  },
  servers: [
    {
      url: `http://localhost:${config.port}/api`,
      description: 'Servidor de Desenvolvimento',
    },
    {
      url: 'https://api.example.com/api',
      description: 'Servidor de Produção',
    },
  ],
  tags: [
    {
      name: 'Health',
      description: 'Endpoints de status e saúde da API',
    },
    {
      name: 'CNPJ',
      description: 'Operações relacionadas a consultas de CNPJ',
    },
    {
      name: 'CCC',
      description: 'Consultas ao Cadastro de Contribuintes (Inscrições Estaduais)',
    },
  ],
  components: {
    schemas: {
      SuccessResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: {
            type: 'object',
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'string',
            example: 'Descrição do erro',
          },
          statusCode: {
            type: 'integer',
            example: 400,
          },
          timestamp: {
            type: 'string',
            format: 'date-time',
            example: '2026-01-13T10:30:00.000Z',
          },
          path: {
            type: 'string',
            example: '/api/cnpj/123',
          },
        },
      },
      HealthCheckResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          status: {
            type: 'string',
            example: 'ok',
          },
          timestamp: {
            type: 'string',
            format: 'date-time',
            example: '2026-01-13T10:30:00.000Z',
          },
        },
      },
      CNPJAddress: {
        type: 'object',
        properties: {
          municipality: {
            type: 'string',
            example: 'São Paulo',
          },
          street: {
            type: 'string',
            example: 'Avenida Paulista',
          },
          number: {
            type: 'string',
            example: '1000',
          },
          district: {
            type: 'string',
            example: 'Bela Vista',
          },
          city: {
            type: 'string',
            example: 'São Paulo',
          },
          state: {
            type: 'string',
            example: 'SP',
          },
          zip: {
            type: 'string',
            example: '01310-100',
          },
        },
      },
      CNPJCompany: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            example: 37335118,
          },
          name: {
            type: 'string',
            example: 'EMPRESA EXEMPLO LTDA',
          },
          equity: {
            type: 'number',
            example: 1000000,
          },
          nature: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 206,
              },
              text: {
                type: 'string',
                example: 'Sociedade Empresária Limitada',
              },
            },
          },
          size: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 3,
              },
              acronym: {
                type: 'string',
                example: 'ME',
              },
              text: {
                type: 'string',
                example: 'Microempresa',
              },
            },
          },
        },
      },
      CNPJOfficeResponse: {
        type: 'object',
        properties: {
          taxId: {
            type: 'string',
            example: '37335118000180',
          },
          alias: {
            type: 'string',
            example: 'NOME FANTASIA',
          },
          founded: {
            type: 'string',
            format: 'date',
            example: '2010-01-01',
          },
          head: {
            type: 'boolean',
            example: true,
          },
          statusDate: {
            type: 'string',
            format: 'date',
            example: '2010-01-01',
          },
          status: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 2,
              },
              text: {
                type: 'string',
                example: 'Ativa',
              },
            },
          },
          address: {
            $ref: '#/components/schemas/CNPJAddress',
          },
          mainActivity: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 6201501,
              },
              text: {
                type: 'string',
                example: 'Desenvolvimento de programas de computador sob encomenda',
              },
            },
          },
          company: {
            $ref: '#/components/schemas/CNPJCompany',
          },
          updated: {
            type: 'string',
            format: 'date-time',
            example: '2026-01-10T15:30:00.000Z',
          },
        },
      },
      ClearCacheResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          message: {
            type: 'string',
            example: 'Cache limpo com sucesso',
          },
        },
      },
      CCCRegistration: {
        type: 'object',
        properties: {
          number: {
            type: 'string',
            example: '0962101427',
          },
          state: {
            type: 'string',
            example: 'RS',
          },
          enabled: {
            type: 'boolean',
            example: true,
          },
          statusDate: {
            type: 'string',
            format: 'date',
            example: '2021-01-21',
          },
          status: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 2,
              },
              text: {
                type: 'string',
                example: 'Bloqueado como destinatário na UF',
              },
            },
          },
          type: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 2,
              },
              text: {
                type: 'string',
                example: 'IE Substituto Tributário',
              },
            },
          },
        },
      },
      CCCResponse: {
        type: 'object',
        properties: {
          taxId: {
            type: 'string',
            example: '37335118000180',
          },
          updated: {
            type: 'string',
            format: 'date-time',
            example: '2024-06-05T17:52:39.136Z',
          },
          name: {
            type: 'string',
            example: 'CNPJA TECNOLOGIA LTDA',
          },
          originState: {
            type: 'string',
            example: 'PR',
          },
          registrations: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/CCCRegistration',
            },
          },
        },
      },
    },
    responses: {
      BadRequest: {
        description: 'Requisição inválida',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              success: false,
              error: 'CNPJ inválido. Deve conter 14 dígitos.',
              statusCode: 400,
              timestamp: '2026-01-13T10:30:00.000Z',
              path: '/api/cnpj/123',
            },
          },
        },
      },
      Unauthorized: {
        description: 'Não autorizado - chave de API inválida',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              success: false,
              error: 'Chave de API inválida',
              statusCode: 401,
              timestamp: '2026-01-13T10:30:00.000Z',
              path: '/api/ccc/37335118000180',
            },
          },
        },
      },
      NotFound: {
        description: 'Recurso não encontrado',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              success: false,
              error: 'CNPJ não encontrado',
              statusCode: 404,
              timestamp: '2026-01-13T10:30:00.000Z',
              path: '/api/cnpj/00000000000000',
            },
          },
        },
      },
      TooManyRequests: {
        description: 'Limite de requisições excedido',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              success: false,
              error: 'Muitas requisições. Tente novamente mais tarde.',
              statusCode: 429,
              timestamp: '2026-01-13T10:30:00.000Z',
              path: '/api/cnpj/37335118000180',
            },
          },
        },
      },
      InternalServerError: {
        description: 'Erro interno do servidor',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              success: false,
              error: 'Erro interno do servidor',
              statusCode: 500,
              timestamp: '2026-01-13T10:30:00.000Z',
              path: '/api/cnpj/37335118000180',
            },
          },
        },
      },
      ServiceUnavailable: {
        description: 'Serviço temporariamente indisponível',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            example: {
              success: false,
              error: 'Serviço temporariamente indisponível',
              statusCode: 503,
              timestamp: '2026-01-13T10:30:00.000Z',
              path: '/api/ccc/37335118000180',
            },
          },
        },
      },
    },
  },
};

const options: swaggerJsdoc.Options = {
  swaggerDefinition,
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
