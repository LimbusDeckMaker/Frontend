/**
 * Integration Test: 데이터 일관성 검증
 * 캐시 데이터와 API 데이터 간의 일관성 검증
 */

import { test, expect } from '../helpers/setup';
import { loadCacheFile, compareCacheData } from '../helpers/cache-helpers';
import { fetchAPI, API_ENDPOINTS } from '../helpers/api-helpers';

test.describe('Integration: 데이터 일관성 검증', () => {
  test('뉴스 캐시와 API 데이터가 일치한다', async () => {
    const cache = await loadCacheFile('main/news.json');
    const apiData = await fetchAPI(API_ENDPOINTS.NEWS);

    expect(cache).not.toBeNull();
    
    if (cache) {
      const isEqual = compareCacheData(cache.data, apiData);
      
      // 데이터가 완전히 같거나, 최소한 길이는 같아야 함
      if (!isEqual) {
        expect(cache.data.length).toBe(apiData.length);
      }
    }
  });

  test('티어 캐시와 API 데이터가 일치한다', async () => {
    const cache = await loadCacheFile('tier/reroll.json');
    const apiData = await fetchAPI(API_ENDPOINTS.REROLL_TIER);

    expect(cache).not.toBeNull();
    
    if (cache) {
      expect(cache.data.length).toBe(apiData.length);
      
      // 첫 번째 아이템의 ID가 같은지 확인
      if (cache.data.length > 0) {
        expect(cache.data[0].identityId).toBe(apiData[0].identityId);
      }
    }
  });

  test('Identity 상세 캐시와 API 데이터가 일치한다', async () => {
    const testId = 1;
    const cache = await loadCacheFile(`identity/details/${testId}.json`);
    const apiData = await fetchAPI(`${API_ENDPOINTS.IDENTITY_DETAIL}/${testId}`);

    expect(cache).not.toBeNull();
    
    if (cache) {
      expect(cache.data.id).toBe(apiData.id);
      expect(cache.data.name).toBe(apiData.name);
      expect(cache.data.character).toBe(apiData.character);
    }
  });

  test('Ego 상세 캐시와 API 데이터가 일치한다', async () => {
    const testId = 1;
    const cache = await loadCacheFile(`ego/details/${testId}.json`);
    const apiData = await fetchAPI(`${API_ENDPOINTS.EGO_DETAIL}/${testId}`);

    expect(cache).not.toBeNull();
    
    if (cache) {
      expect(cache.data.id).toBe(apiData.id);
      expect(cache.data.name).toBe(apiData.name);
      expect(cache.data.character).toBe(apiData.character);
    }
  });
});
