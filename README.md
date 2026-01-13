# API de Consulta CNPJ

API REST desenvolvida em Node.js com TypeScript para consulta de informações de empresas brasileiras através da API CNPJA, com sistema de cache Redis para otimização de performance.

## 🚀 Características

- **TypeScript**: Tipagem estática para maior segurança e produtividade
- **Cache Redis**: Cache inteligente com TTL configurável
- **Rate Limiting**: Proteção contra abuse com limites de requisições
- **Validação**: Validação robusta de CNPJs
- **Tratamento de Erros**: Sistema completo de tratamento de erros
- **Segurança**: Helmet, CORS e boas práticas de segurança
- **Logging**: Sistema de logs para monitoramento
- **Compression**: Compressão de respostas para melhor performance

## 📋 Pré-requisitos

- Node.js (v16 ou superior)
- Redis (v6 ou superior)
- Chave de API da CNPJA (obtenha em https://cnpja.com)

## 🔧 Instalação

1. Clone o repositório e instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

3. Edite o arquivo `.env` com suas configurações:
```env
PORT=3000
NODE_ENV=development

CNPJA_API_KEY=sua-chave-aqui

REDIS_HOST=localhost
REDIS_PORT=6379
CACHE_TTL=3600
```

4. Inicie o Redis com Docker Compose:
```bash
# Apenas Redis (para desenvolvimento local)
npm run docker:dev

# Ou Redis + API completa
npm run docker:prod
```

## 🚀 Executando a aplicação

### Desenvolvimento Local (Node.js + Redis no Docker)
```bash
# 1. Iniciar Redis
npm run docker:dev

# 2. Rodar aplicação
npm run dev
```

### Produção com Docker (Tudo containerizado)
```bash
# Build e iniciar todos os serviços
npm run docker:prod

# Ver logs
npm run docker:logs
```

### Produção Local (Build manual)
```bash
npm run build
npm start
```

Veja mais detalhes em [DOCKER.md](DOCKER.md)

## 📚 Endpoints

Acesse a documentação interativa completa em: **http://localhost:3000/api-docs**

### Health Check
```http
GET /api/health
```

Verifica se a API está funcionando.

**Resposta:**
```json
{
  "success": true,
  "status": "ok",
  "timestamp": "2026-01-13T10:30:00.000Z"
}
```

### Consultar CNPJ
```http
GET /api/cnpj/:cnpj
```

Busca informações de uma empresa pelo CNPJ.

**Parâmetros:**
- `cnpj` (string): CNPJ da empresa (com ou sem formatação)

**Exemplo:**
```bash
curl http://localhost:3000/api/cnpj/37335118000180
```

### Consultar Cadastro de Contribuintes (CCC)
```http
GET /api/ccc/:cnpj
```

Busca informações de inscrições estaduais pelo CNPJ/CPF.

**Parâmetros:**
- `cnpj` (string): CNPJ ou CPF de produtor rural

**Query Parameters (opcional):**
- `states` (string): UFs separadas por vírgula. Padrão: `ALL`. Aceita: `ORIGIN`, `ALL`, ou UFs específicas (RS,SP,PR)
- `source` (string): Fonte de dados. Valores: `AUTO` (padrão), `CCC`, `SINTEGRA`
- `strategy` (string): Estratégia de cache. Valores: `CACHE_IF_ERROR` (padrão), `CACHE_IF_FRESH`, `CACHE`, `ONLINE`
- `maxAge` (number): Idade máxima do cache em dias (padrão: 45)
- `maxStale` (number): Idade máxima para cache em erro (padrão: 365)
- `sync` (boolean): Aguarda compensação de créditos

**Exemplos:**
```bash
# Consulta básica (todas as UFs)
curl http://localhost:3000/api/ccc/37335118000180

# UFs específicas
curl "http://localhost:3000/api/ccc/37335118000180?states=RS,SP"

# Apenas cache (sem custo)
curl "http://localhost:3000/api/ccc/37335118000180?strategy=CACHE"

# Com fonte específica
curl "http://localhost:3000/api/ccc/37335118000180?source=SINTEGRA&states=PR"
```

**Resposta de sucesso:**
```json
{
  "success": true,
  "data": {
    "taxId": "37335118000180",
    "alias": "NOME FANTASIA",
    "founded": "2010-01-01",
    "head": true,
    "status": {
      "id": 2,
      "text": "Ativa"
    },
    "address": {
      "street": "Rua Exemplo",
      "number": "123",
      "district": "Bairro",
      "city": "São Paulo",
      "state": "SP",
      "zip": "01234-567"
    },
    "company": {
      "name": "EMPRESA EXEMPLO LTDA",
      "equity": 1000000,
      "nature": {
        "id": 206,
        "text": "Sociedade Empresária Limitada"
      }
    }
  }
}
```

### Limpar Cache
```http
DELETE /api/cnpj/:cnpj/cache
```

Remove o cache de um CNPJ específico.

**Exemplo:**
```bash
curl -X DELETE http://localhost:3000/api/cnpj/37335118000180/cache
```

## 🛡️ Segurança e Rate Limiting

- **Global Rate Limit**: 100 requisições por 15 minutos por IP
- **CNPJ Rate Limit**: 30 requisições por minuto por IP/CNPJ
- **Helmet**: Headers de segurança configurados
- **CORS**: Configurável por ambiente

## 🗂️ Estrutura do Projeto

```
src/
├── config/           # Configurações da aplicação
│   ├── index.ts      # Configurações gerais
│   └── redis.ts      # Cliente Redis
├── controllers/      # Controllers
│   └── cnpj.controller.ts
├── middleware/       # Middlewares
│   ├── error.middleware.ts
│   ├── rateLimit.middleware.ts
│   └── validation.middleware.ts
├── routes/           # Rotas da API
│   ├── index.ts
│   └── cnpj.routes.ts
├── services/         # Lógica de negócio
│   └── cnpja.service.ts
├── utils/            # Utilitários
│   └── types.ts
├── app.ts            # Configuração do Express
└── server.ts         # Entry point
```

## 🧪 Como funciona o Cache

1. Ao consultar um CNPJ, a API primeiro verifica se os dados estão no cache Redis
2. Se encontrado no cache (cache hit), retorna imediatamente
3. Se não encontrado (cache miss), consulta a API CNPJA
4. Os dados são salvos no cache com TTL configurável (padrão: 1 hora)
5. Após o TTL expirar, a próxima consulta buscará dados atualizados

## 🔍 Validação de CNPJ

A API valida:
- Formato do CNPJ (14 dígitos)
- Remove automaticamente caracteres especiais (./-)
- Retorna erros claros em caso de CNPJ inválido

## 📝 Tratamento de Erros

A API retorna erros estruturados:

```json
{
  "success": false,
  "error": "Descrição do erro",
  "statusCode": 400,
  "timestamp": "2026-01-13T10:30:00.000Z",
  "path": "/api/cnpj/123"
}
```

**Códigos de erro:**
- `400`: CNPJ inválido
- `404`: CNPJ não encontrado
- `401`: Chave de API inválida
- `429`: Limite de requisições excedido
- `503`: Erro de rede/API indisponível
- `500`: Erro interno do servidor

## 🌟 Boas Práticas Implementadas

- ✅ Separação de responsabilidades (MVC)
- ✅ Injeção de dependências
- ✅ Tratamento centralizado de erros
- ✅ Validação de entrada
- ✅ Cache inteligente
- ✅ Rate limiting
- ✅ Logging estruturado
- ✅ Tipagem forte com TypeScript
- ✅ Configuração por variáveis de ambiente
- ✅ Graceful shutdown
- ✅ Compressão de respostas
- ✅ Headers de segurança