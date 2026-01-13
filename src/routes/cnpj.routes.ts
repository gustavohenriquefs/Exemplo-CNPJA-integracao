import { Router } from 'express';
import { cnpjController } from '../controllers/cnpj.controller';

const router = Router();

/**
 * @swagger
 * /cnpj/{cnpj}:
 *   get:
 *     tags:
 *       - CNPJ
 *     summary: Consultar informações de empresa por CNPJ
 *     description: |
 *       Retorna informações detalhadas de uma empresa brasileira através do CNPJ.
 *       Os dados são consultados da API CNPJA e armazenados em cache Redis por 1 hora.
 *     parameters:
 *       - in: path
 *         name: cnpj
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^\d{14}$'
 *         description: CNPJ da empresa (14 dígitos, com ou sem formatação)
 *         example: '37335118000180'
 *     responses:
 *       200:
 *         description: Dados da empresa retornados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CNPJOfficeResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:cnpj', cnpjController.getOfficeByCNPJ.bind(cnpjController));

/**
 * @swagger
 * /cnpj/{cnpj}/cache:
 *   delete:
 *     tags:
 *       - CNPJ
 *     summary: Limpar cache de um CNPJ específico
 *     description: |
 *       Remove os dados armazenados em cache para um CNPJ específico.
 *       A próxima consulta irá buscar dados atualizados da API CNPJA.
 *     parameters:
 *       - in: path
 *         name: cnpj
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^\d{14}$'
 *         description: CNPJ da empresa (14 dígitos, com ou sem formatação)
 *         example: '37335118000180'
 *     responses:
 *       200:
 *         description: Cache limpo com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ClearCacheResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete('/:cnpj/cache', cnpjController.clearCache.bind(cnpjController));

export default router;
