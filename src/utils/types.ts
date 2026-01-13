export interface CNPJAddress {
  municipality: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  zip: string;
  details?: string;
  country?: {
    id: number;
    name: string;
  };
}

export interface CNPJPhone {
  area: string;
  number: string;
}

export interface CNPJEmail {
  address: string;
  domain: string;
}

export interface CNPJActivity {
  id: number;
  text: string;
}

export interface CNPJCompany {
  id: number;
  name: string;
  equity: number;
  nature: {
    id: number;
    text: string;
  };
  size: {
    id: number;
    acronym: string;
    text: string;
  };
  simples?: {
    optant: boolean;
    since?: string;
  };
  simei?: {
    optant: boolean;
    since?: string;
  };
}

export interface CNPJOfficeResponse {
  taxId: string;
  alias?: string;
  founded: string;
  head: boolean;
  statusDate: string;
  status: {
    id: number;
    text: string;
  };
  address: CNPJAddress;
  phones?: CNPJPhone[];
  emails?: CNPJEmail[];
  mainActivity: CNPJActivity;
  sideActivities?: CNPJActivity[];
  company: CNPJCompany;
  updated: string;
}

export interface CCCRegistration {
  number: string;
  state: string;
  enabled: boolean;
  statusDate: string;
  status: {
    id: number;
    text: string;
  };
  type: {
    id: number;
    text: string;
  };
}

export interface CCCResponse {
  taxId: string;
  updated: string;
  name: string;
  originState: string;
  registrations: CCCRegistration[];
}

export interface CCCQueryParams {
  states?: string;
  source?: 'AUTO' | 'CCC' | 'SINTEGRA';
  strategy?: 'ONLINE' | 'CACHE_IF_FRESH' | 'CACHE_IF_ERROR' | 'CACHE';
  maxAge?: number;
  maxStale?: number;
  sync?: boolean;
}

export interface CacheData<T> {
  data: T;
  cachedAt: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  details?: unknown;
}
