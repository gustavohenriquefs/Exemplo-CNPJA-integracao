import rateLimit from 'express-rate-limit';
import { config } from '../config';

/**
 * Rate limiter global
 */
export const globalRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: 'Muitas requisições. Tente novamente mais tarde.',
    retryAfter: Math.ceil(config.rateLimit.windowMs / 60000), // em minutos
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Muitas requisições. Tente novamente mais tarde.',
      retryAfter: Math.ceil(config.rateLimit.windowMs / 60000),
    });
  },
});

/**
 * Rate limiter específico para consultas de CNPJ
 */
export const cnpjRateLimiter = rateLimit({
  windowMs: 60000, // 1 minuto
  max: 30, // 30 requisições por minuto
  message: {
    success: false,
    error: 'Limite de consultas excedido. Tente novamente em alguns segundos.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
