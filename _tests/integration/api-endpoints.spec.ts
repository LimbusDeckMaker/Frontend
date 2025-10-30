/**
 * Integration Test: API 엔드포인트 전체 검증
 * 모든 주요 API 엔드포인트의 통합 동작 검증
 */

import { test, expect } from '../helpers/setup';
import { API_ENDPOINTS, fetchAPI, measureResponseTime } from '../helpers/api-helpers';

test.describe('Integration: API 엔드포인트 전체 검증', () => {
  test('모든 Main API 엔드포인트가 정상 응답한다', async () => {
    const endpoints = [
      { name: 'news', url: API_ENDPOINTS.NEWS },
      { name: 'notice', url: API_ENDPOINTS.NOTICE },
      { name: 'youtube', url: API_ENDPOINTS.YOUTUBE },
    ];

    for (const endpoint of endpoints) {
      const result = await fetchAPI(endpoint.url);
      expect(result).not.toBeNull();
    }
  });

  test('모든 Tier API 엔드포인트가 정상 응답한다', async () => {
    const endpoints = [
      { name: 'reroll', url: API_ENDPOINTS.REROLL_TIER },
      { name: 'keyword', url: API_ENDPOINTS.KEYWORD_TIER },
    ];

    for (const endpoint of endpoints) {
      const result = await fetchAPI(endpoint.url);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    }
  });

  test('모든 API가 합리적인 응답 시간을 가진다', async () => {
    const endpoints = [
      () => fetchAPI(API_ENDPOINTS.NEWS),
      () => fetchAPI(API_ENDPOINTS.NOTICE),
      () => fetchAPI(API_ENDPOINTS.REROLL_TIER),
    ];

    for (const apiCall of endpoints) {
      const { duration } = await measureResponseTime(apiCall);
      
      // 5초 이내 응답 (합리적인 임계값)
      expect(duration).toBeLessThan(5000);
    }
  });

  test('Dictionary API가 ID 기반 조회를 정상 수행한다', async () => {
    const testIds = [1, 2, 3];

    for (const id of testIds) {
      const identity = await fetchAPI(API_ENDPOINTS.IDENTITY_DETAIL(id));
      const ego = await fetchAPI(API_ENDPOINTS.EGO_DETAIL(id));

      expect(identity).not.toBeNull();
      expect(identity.id).toBe(id);
      
      expect(ego).not.toBeNull();
      expect(ego.id).toBe(id);
    }
  });
});
