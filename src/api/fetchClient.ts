/**
 * 백엔드 API 공용 fetch 래퍼 (단일 FetchClient).
 * - base URL 단일화 (`./apiBaseUrl` — NEXT_PUBLIC_USE_LOCAL_API로 로컬/운영 전환)
 * - Next.js Data Cache 옵션(revalidate/tags) passthrough
 * - 실패 응답은 ApiError로 통합
 */

import { API_BASE_URL } from "./apiBaseUrl";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface FetchOptions {
  /** Next.js Data Cache revalidate (초). false = 캐시 안 함 */
  revalidate?: number | false;
  /** Next.js Data Cache tags */
  tags?: string[];
  cache?: RequestCache;
  headers?: HeadersInit;
}

interface NextFetchConfig {
  revalidate?: number | false;
  tags?: string[];
}

function toRequestInit(
  method: string,
  options: FetchOptions = {},
  body?: unknown
): RequestInit {
  const { revalidate, tags, cache, headers } = options;
  const init: RequestInit & { next?: NextFetchConfig } = { method };

  if (cache) init.cache = cache;

  if (revalidate !== undefined || tags) {
    init.next = {
      ...(revalidate !== undefined && { revalidate }),
      ...(tags && { tags }),
    };
  }

  if (body !== undefined) {
    init.body = JSON.stringify(body);
    init.headers = { "Content-Type": "application/json", ...headers };
  } else if (headers) {
    init.headers = headers;
  }

  return init;
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new ApiError(
      `HTTP error! status: ${response.status}`,
      response.status
    );
  }
  // 204 등 빈 응답 바디 대응
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Spring 백엔드(`NEXT_PUBLIC_API_URL`) 호출용 클라이언트 */
export const fetchClient = {
  get<T>(path: string, options?: FetchOptions): Promise<T> {
    return request<T>(`${API_BASE_URL}${path}`, toRequestInit("GET", options));
  },
  post<T>(path: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return request<T>(
      `${API_BASE_URL}${path}`,
      toRequestInit("POST", options, body)
    );
  },
  delete<T>(path: string, options?: FetchOptions): Promise<T> {
    return request<T>(
      `${API_BASE_URL}${path}`,
      toRequestInit("DELETE", options)
    );
  },
};

/** Next.js 내부 Route Handler(`/api/*`) 호출용 클라이언트 */
export const fetchInternal = {
  get<T>(path: string, options?: FetchOptions): Promise<T> {
    return request<T>(path, toRequestInit("GET", options));
  },
  post<T>(path: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return request<T>(path, toRequestInit("POST", options, body));
  },
  patch<T>(path: string, body?: unknown, options?: FetchOptions): Promise<T> {
    return request<T>(path, toRequestInit("PATCH", options, body));
  },
  delete<T>(path: string, options?: FetchOptions): Promise<T> {
    return request<T>(path, toRequestInit("DELETE", options));
  },
};
