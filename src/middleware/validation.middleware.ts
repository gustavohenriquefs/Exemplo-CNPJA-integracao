import { Request, Response, NextFunction } from 'express';

/**
 * Middleware de logging de requisições
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMessage = `${req.method} ${req.path} ${res.statusCode} - ${duration}ms`;
    
    if (res.statusCode >= 400) {
      console.error(logMessage);
    } else {
      console.log(logMessage);
    }
  });

  next();
};

/**
 * Middleware de validação de CNPJ
 */
export const validateCNPJ = (req: Request, res: Response, next: NextFunction): void => {
  const cnpjParam = req.params.cnpj;
  const cnpj = Array.isArray(cnpjParam) ? cnpjParam[0] : cnpjParam;

  if (!cnpj) {
    res.status(400).json({
      success: false,
      error: 'CNPJ é obrigatório',
    });
    return;
  }

  // Remove formatação
  const cleanCNPJ = cnpj.replace(/[^\d]/g, '');

  // Valida formato
  if (!/^\d{14}$/.test(cleanCNPJ)) {
    res.status(400).json({
      success: false,
      error: 'CNPJ inválido. Deve conter 14 dígitos.',
    });
    return;
  }

  // Atualiza o parâmetro com o CNPJ limpo
  req.params.cnpj = cleanCNPJ;
  
  next();
};
