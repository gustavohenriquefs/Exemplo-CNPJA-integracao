import { Request, Response, NextFunction } from 'express';

export interface ErrorResponse {
  success: false;
  error: string;
  statusCode: number;
  timestamp: string;
  path: string;
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/**
 * Middleware de tratamento de erros global
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Erro interno do servidor';

  // Se for um erro operacional (esperado)
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.message) {
    // Erros conhecidos da aplicação
    if (err.message.includes('CNPJ inválido') || err.message.includes('Requisição inválida')) {
      statusCode = 400;
      message = err.message;
    } else if (err.message.includes('não encontrado')) {
      statusCode = 404;
      message = err.message;
    } else if (err.message.includes('Chave de API')) {
      statusCode = 401;
      message = err.message;
    } else if (err.message.includes('Limite de requisições')) {
      statusCode = 429;
      message = err.message;
    } else if (err.message.includes('Erro interno no servidor da API')) {
      statusCode = 500;
      message = err.message;
    } else if (err.message.includes('temporariamente indisponível')) {
      statusCode = 503;
      message = err.message;
    } else if (err.message.includes('Erro de rede')) {
      statusCode = 503;
      message = err.message;
    } else {
      message = err.message;
    }
  }

  // Log do erro (em produção, usar um logger apropriado)
  console.error('Error:', {
    statusCode,
    message: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
  });

  const errorResponse: ErrorResponse = {
    success: false,
    error: message,
    statusCode,
    timestamp: new Date().toISOString(),
    path: req.path,
  };

  res.status(statusCode).json(errorResponse);
};

/**
 * Middleware para rotas não encontradas
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `Rota não encontrada: ${req.method} ${req.path}`,
    statusCode: 404,
    timestamp: new Date().toISOString(),
    path: req.path,
  });
};
