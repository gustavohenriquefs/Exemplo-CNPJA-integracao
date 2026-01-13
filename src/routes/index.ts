import { Router } from 'express';
import cnpjRoutes from './cnpj.routes';
import cccRoutes from './ccc.routes';
import { cnpjController } from '../controllers/cnpj.controller';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Verificar saúde da API
 *     description: Endpoint para verificar se a API está funcionando corretamente
 *     responses:
 *       200:
 *         description: API está funcionando
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthCheckResponse'
 */
router.get('/health', cnpjController.healthCheck.bind(cnpjController));

// CNPJ routes
router.use('/cnpj', cnpjRoutes);
// CCC routes
router.use('/ccc', cccRoutes);


export default router;
