import axios, { AxiosInstance, AxiosError } from 'axios';
import { config } from '../config';
import { redisClient } from '../config/redis';
import { CNPJOfficeResponse, CCCResponse, CCCQueryParams, CacheData } from '../utils/types';

export class CNPJAService {
  private axiosInstance: AxiosInstance;
  private cachePrefixOffice = 'cnpj:office:';
  private cachePrefixCCC = 'cnpj:ccc:';

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: config.cnpja.apiUrl,
      timeout: 10000,
      headers: {
        'Authorization': config.cnpja.apiKey,
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Busca informações de uma empresa pelo CNPJ
   * @param cnpj - CNPJ da empresa (com ou sem formatação)
   * @returns Dados da empresa
   */
  async getOfficeByCNPJ(cnpj: string): Promise<CNPJOfficeResponse> {
    const cleanCNPJ = this.cleanCNPJ(cnpj);
    this.validateCNPJ(cleanCNPJ);

    // Tenta buscar no cache primeiro
    const cachedData = await this.getFromCache<CNPJOfficeResponse>(this.cachePrefixOffice, cleanCNPJ);
    if (cachedData) {
      console.log(`Cache hit for Office CNPJ: ${cleanCNPJ}`);
      return cachedData;
    }

    console.log(`Cache miss for Office CNPJ: ${cleanCNPJ}. Fetching from API...`);

    try {
      const response = await this.axiosInstance.get<CNPJOfficeResponse>(`/office/${cleanCNPJ}`);
      
      // Salva no cache
      await this.saveToCache(this.cachePrefixOffice, cleanCNPJ, response.data);
      
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error; // TypeScript requires this even though handleError always throws
    }
  }

  /**
   * Busca cadastro de contribuintes pelo CNPJ
   * @param cnpj - CNPJ da empresa (com ou sem formatação)
   * @param queryParams - Parâmetros de consulta da API CNPJA
   * @returns Dados do cadastro de contribuintes
   */
  async getCCCByCNPJ(cnpj: string, queryParams?: CCCQueryParams): Promise<CCCResponse> {
    const cleanCNPJ = this.cleanCNPJ(cnpj);
    this.validateCNPJ(cleanCNPJ);

    // Parâmetro states é obrigatório, usa ALL como padrão
    const states = queryParams?.states || 'ALL';

    // Se a estratégia for CACHE, busca apenas no cache local
    if (queryParams?.strategy === 'CACHE') {
      const cachedData = await this.getFromCache<CCCResponse>(this.cachePrefixCCC, cleanCNPJ);
      if (cachedData) {
        console.log(`Cache hit for CCC CNPJ: ${cleanCNPJ}`);
        return cachedData;
      }
      throw new Error('Dados não encontrados no cache');
    }

    // Tenta buscar no cache primeiro (exceto se strategy for ONLINE)
    if (queryParams?.strategy !== 'ONLINE') {
      const cachedData = await this.getFromCache<CCCResponse>(this.cachePrefixCCC, cleanCNPJ);
      if (cachedData) {
        console.log(`Cache hit for CCC CNPJ: ${cleanCNPJ}`);
        return cachedData;
      }
    }

    console.log(`Cache miss for CCC CNPJ: ${cleanCNPJ}. Fetching from API with states=${states}...`);

    try {
      // Monta os query parameters (taxId e states são obrigatórios)
      const params: Record<string, string | number | boolean> = {
        taxId: cleanCNPJ, // CNPJ/CPF como query parameter
        states, // Sempre inclui states
      };
      
      if (queryParams?.source) params.source = queryParams.source;
      if (queryParams?.strategy) params.strategy = queryParams.strategy;
      if (queryParams?.maxAge) params.maxAge = queryParams.maxAge;
      if (queryParams?.maxStale) params.maxStale = queryParams.maxStale;
      if (queryParams?.sync !== undefined) params.sync = queryParams.sync;

      const response = await this.axiosInstance.get<CCCResponse>('/ccc', { params });
      
      // Salva no cache se não for estratégia ONLINE
      if (queryParams?.strategy !== 'ONLINE') {
        await this.saveToCache(this.cachePrefixCCC, cleanCNPJ, response.data);
      }
      
      return response.data;
    } catch (error) {
      // Se estratégia for CACHE_IF_ERROR, tenta retornar cache antigo
      if (queryParams?.strategy === 'CACHE_IF_ERROR') {
        const cachedData = await this.getFromCache<CCCResponse>(this.cachePrefixCCC, cleanCNPJ);
        if (cachedData) {
          console.log(`Returning stale cache for CCC CNPJ: ${cleanCNPJ} due to API error`);
          return cachedData;
        }
      }
      
      this.handleError(error);
      throw error;
    }
  }

  /**
   * Remove formatação do CNPJ
   */
  private cleanCNPJ(cnpj: string): string {
    return cnpj.replace(/[^\d]/g, '');
  }

  /**
   * Valida o formato do CNPJ
   */
  private validateCNPJ(cnpj: string): void {
    if (!/^\d{14}$/.test(cnpj)) {
      throw new Error('CNPJ inválido. Deve conter 14 dígitos.');
    }
  }

  /**
   * Busca dados no cache
   */
  private async getFromCache<T>(prefix: string, cnpj: string): Promise<T | null> {
    try {
      const cacheKey = `${prefix}${cnpj}`;
      const cachedString = await redisClient.get(cacheKey);
      
      if (!cachedString) {
        return null;
      }

      const cached: CacheData<T> = JSON.parse(cachedString);
      return cached.data;
    } catch (error) {
      console.error('Error getting from cache:', error);
      return null;
    }
  }

  /**
   * Salva dados no cache
   */
  private async saveToCache<T>(prefix: string, cnpj: string, data: T): Promise<void> {
    try {
      const cacheKey = `${prefix}${cnpj}`;
      const cacheData: CacheData<T> = {
        data,
        cachedAt: Date.now(),
      };
      
      await redisClient.set(
        cacheKey,
        JSON.stringify(cacheData),
        config.cache.ttl
      );
      
      console.log(`Data cached for CNPJ: ${cnpj} with TTL: ${config.cache.ttl}s`);
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  }

  /**
   * Trata erros da API
   */
  private handleError(error: unknown): never {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ message?: string }>;
      
      if (axiosError.response) {
        const status = axiosError.response.status;
        const message = axiosError.response.data?.message || 'Erro ao consultar API CNPJA';
        
        if (status === 400) {
          throw new Error('Requisição inválida');
        } else if (status === 401) {
          throw new Error('Chave de API inválida');
        } else if (status === 404) {
          throw new Error('CNPJ não encontrado');
        } else if (status === 429) {
          throw new Error('Limite de requisições excedido');
        } else if (status === 500) {
          throw new Error('Erro interno no servidor da API CNPJA');
        } else if (status === 503) {
          throw new Error('Serviço temporariamente indisponível');
        } else {
          throw new Error(`Erro na API: ${message}`);
        }
      } else if (axiosError.request) {
        throw new Error('Erro de rede: não foi possível conectar à API CNPJA');
      }
    }
    
    throw new Error('Erro desconhecido ao processar requisição');
  }

  /**
   * Limpa o cache de um CNPJ específico (office e CCC)
   */
  async clearCache(cnpj: string, type: 'office' | 'ccc' | 'all' = 'all'): Promise<void> {
    const cleanCNPJ = this.cleanCNPJ(cnpj);
    
    if (type === 'office' || type === 'all') {
      const cacheKey = `${this.cachePrefixOffice}${cleanCNPJ}`;
      await redisClient.del(cacheKey);
      console.log(`Cache cleared for Office CNPJ: ${cleanCNPJ}`);
    }
    
    if (type === 'ccc' || type === 'all') {
      const cacheKey = `${this.cachePrefixCCC}${cleanCNPJ}`;
      await redisClient.del(cacheKey);
      console.log(`Cache cleared for CCC CNPJ: ${cleanCNPJ}`);
    }
  }
}

export const cnpjaService = new CNPJAService();
