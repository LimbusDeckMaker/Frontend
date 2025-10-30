/**
 * API 테스트 헬퍼 함수들
 * Playwright 테스트에서 API 호출 및 검증을 위한 유틸리티
 */

import { expect } from '@playwright/test';

/**
 * API 베이스 URL
 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://baslimbus.store';

/**
 * API 엔드포인트 경로
 */
export const API_ENDPOINTS = {
  // Main API
  NEWS: '/main/news',
  NOTICE: '/board/notice',
  YOUTUBE: '/main/youtube',
  
  // Dictionary API
  IDENTITY_ALL: '/dictionary/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9',
  IDENTITY_DETAIL: (id: number) => `/dictionary/identity/${id}`,
  EGO_ALL: '/dictionary/ego?minWeight=1&maxWeight=9',
  EGO_DETAIL: (id: number) => `/dictionary/ego/${id}`,
  PASSIVE_ALL: '/dictionary/passive',
  
  // Tier API
  REROLL_TIER: '/dictionary/tier/identity/reroll',
  KEYWORD_TIER: '/dictionary/tier/identity/keyword',
  
  // Search API
  SEARCH: (query: string) => `/dictionary/search?query=${encodeURIComponent(query)}`,
} as const;

/**
 * HTTP GET 요청 수행
 */
export async function fetchAPI<T>(endpoint: string): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * API 응답 타임아웃 체크
 */
export async function fetchAPIWithTimeout<T>(
  endpoint: string,
  timeoutMs: number = 10000
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if ((error as Error).name === 'AbortError') {
      throw new Error(`API request timeout after ${timeoutMs}ms`);
    }
    throw error;
  }
}

/**
 * 응답 데이터 구조 검증
 */
export function validateResponse<T>(
  data: T,
  validator: (data: T) => boolean,
  errorMessage: string = 'Response validation failed'
): void {
  if (!validator(data)) {
    throw new Error(errorMessage);
  }
}

/**
 * 배열 응답 검증
 */
export function validateArrayResponse<T>(
  data: unknown,
  itemValidator?: (item: T) => boolean
): data is T[] {
  if (!Array.isArray(data)) {
    return false;
  }
  
  if (itemValidator && data.length > 0) {
    return data.every(itemValidator);
  }
  
  return true;
}

/**
 * 객체 응답 검증
 */
export function validateObjectResponse(
  data: unknown,
  requiredKeys: string[]
): data is Record<string, unknown> {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  
  const obj = data as Record<string, unknown>;
  return requiredKeys.every(key => key in obj);
}

/**
 * API 에러 시뮬레이션
 */
export async function mockAPIError(statusCode: number): Promise<never> {
  throw new Error(`Simulated API error: ${statusCode}`);
}

/**
 * 응답 시간 측정
 */
export async function measureResponseTime<T>(
  apiCall: () => Promise<T>
): Promise<{ data: T; duration: number }> {
  const startTime = performance.now();
  const data = await apiCall();
  const endTime = performance.now();
  const duration = endTime - startTime;
  
  return { data, duration };
}

/**
 * 여러 API 동시 호출 테스트
 */
export async function testConcurrentAPIs<T>(
  apiCalls: (() => Promise<T>)[]
): Promise<PromiseSettledResult<T>[]> {
  return Promise.allSettled(apiCalls.map(call => call()));
}
