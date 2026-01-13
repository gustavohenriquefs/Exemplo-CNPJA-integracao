import { Request, Response, NextFunction } from 'express';
import { cnpjaService } from '../services/cnpja.service';

export class CNPJController {
  /**
   * Busca informações de uma empresa pelo CNPJ
   */
  async getOfficeByCNPJ(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cnpjParam = req.params.cnpj;
      const cnpj = Array.isArray(cnpjParam) ? cnpjParam[0] : cnpjParam;

      if (!cnpj) {
        res.status(400).json({
          success: false,
          error: 'CNPJ é obrigatório',
        });
        return;
      }

      const data = await cnpjaService.getOfficeByCNPJ(cnpj);

      res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Busca cadastro de contribuintes pelo CNPJ
   */
  async getCCCByCNPJ(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cnpjParam = req.params.cnpj;
      const cnpj = Array.isArray(cnpjParam) ? cnpjParam[0] : cnpjParam;
      const queryParams = req.query;

      if (!cnpj) {
        res.status(400).json({
          success: false,
          error: 'CNPJ é obrigatório',
        });
        return;
      }

      // Extrai e valida os query parameters
      const cccParams: any = {};
      
      if (queryParams.states) {
        cccParams.states = Array.isArray(queryParams.states) 
          ? queryParams.states[0] 
          : queryParams.states;
      }
      if (queryParams.source) {
        cccParams.source = Array.isArray(queryParams.source) 
          ? queryParams.source[0] 
          : queryParams.source;
      }
      if (queryParams.strategy) {
        cccParams.strategy = Array.isArray(queryParams.strategy) 
          ? queryParams.strategy[0] 
          : queryParams.strategy;
      }
      if (queryParams.maxAge) {
        const maxAgeValue = Array.isArray(queryParams.maxAge) 
          ? queryParams.maxAge[0] 
          : queryParams.maxAge;
        cccParams.maxAge = parseInt(maxAgeValue as string, 10);
      }
      if (queryParams.maxStale) {
        const maxStaleValue = Array.isArray(queryParams.maxStale) 
          ? queryParams.maxStale[0] 
          : queryParams.maxStale;
        cccParams.maxStale = parseInt(maxStaleValue as string, 10);
      }
      if (queryParams.sync) {
        const syncValue = Array.isArray(queryParams.sync) 
          ? queryParams.sync[0] 
          : queryParams.sync;
        cccParams.sync = syncValue === 'true';
      }

      const data = await cnpjaService.getCCCByCNPJ(cnpj, cccParams);

      res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Limpa o cache de um CNPJ específico
   */
  async clearCache(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cnpjParam = req.params.cnpj;
      const cnpj = Array.isArray(cnpjParam) ? cnpjParam[0] : cnpjParam;

      if (!cnpj) {
        res.status(400).json({
          success: false,
          error: 'CNPJ é obrigatório',
        });
        return;
      }

      await cnpjaService.clearCache(cnpj);

      res.status(200).json({
        success: true,
        message: 'Cache limpo com sucesso',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Health check do serviço
   */
  async healthCheck(req: Request, res: Response): Promise<void> {
    res.status(200).json({
      success: true,
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  }
}

export const cnpjController = new CNPJController();
