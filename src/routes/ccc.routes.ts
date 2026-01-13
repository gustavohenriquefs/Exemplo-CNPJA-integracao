import { Router } from 'express';
import { cnpjController } from '../controllers/cnpj.controller';

const router = Router();

/**
 * @swagger
 * /ccc/{cnpj}:
 *   get:
 *     tags:
 *       - CCC
 *     summary: Consultar cadastro de contribuintes por CNPJ/CPF
 *     description: |
 *       Retorna informações do cadastro de contribuintes (CCC) de uma empresa brasileira.
 *       Inclui dados de inscrições estaduais e status junto à Receita Estadual.
 *       
 *       **Custo:**
 *       - 1 ₪ por consulta online
 *       - 0 ₪ por consulta em cache
 *       
 *       **Fontes de dados:**
 *       - AUTO: Utiliza CCC (padrão)
 *       - CCC: Cadastro Centralizado de Contribuintes
 *       - SINTEGRA: Consulta individual por estado
 *     parameters:
 *       - in: path
 *         name: cnpj
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9]{11,14}$'
 *         description: CNPJ ou CPF de produtor rural (11 ou 14 dígitos)
 *         example: '37335118000180'
 *       - in: query
 *         name: states
 *         required: false
 *         schema:
 *           type: string
 *           default: ALL
 *         description: |
 *           UFs separadas por vírgula. Aceita:
 *           - ORIGIN (mesma UF do estabelecimento)
 *           - ALL (todas as UFs - padrão)
 *           - AC, AL, AM, AP, BA, CE, DF, ES, GO, MA, MG, MS, MT, PA, PB, PE, PI, PR, RJ, RN, RO, RR, RS, SC, SE, SP, TO
 *         example: 'ALL'
 *       - in: query
 *         name: source
 *         required: false
 *         schema:
 *           type: string
 *           enum: [AUTO, CCC, SINTEGRA]
 *           default: AUTO
 *         description: Fonte de dados para obtenção das Inscrições Estaduais
 *       - in: query
 *         name: strategy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ONLINE, CACHE_IF_FRESH, CACHE_IF_ERROR, CACHE]
 *           default: CACHE_IF_ERROR
 *         description: |
 *           Estratégia de cache:
 *           - CACHE: Apenas cache (sem custos)
 *           - CACHE_IF_FRESH: Cache se atualizado, senão consulta online
 *           - CACHE_IF_ERROR: Idem ao anterior, mas retorna cache antigo se online falhar
 *           - ONLINE: Sempre online (não recomendado)
 *       - in: query
 *         name: maxAge
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 3650
 *           default: 45
 *         description: Idade máxima em dias que um dado em cache é aceito
 *       - in: query
 *         name: maxStale
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 3650
 *           default: 365
 *         description: Idade máxima em dias para cache em caso de erro (apenas CACHE_IF_ERROR)
 *       - in: query
 *         name: sync
 *         required: false
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Aguarda compensação de créditos de forma síncrona
 *     responses:
 *       200:
 *         description: Dados do cadastro de contribuintes retornados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CCCResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *       503:
 *         $ref: '#/components/responses/ServiceUnavailable'
 */
router.get('/:cnpj', cnpjController.getCCCByCNPJ.bind(cnpjController));

export default router;
