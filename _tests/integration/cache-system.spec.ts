/**
 * Integration Test: 캐시 시스템 전체 플로우
 * 캐시 생성 -> 로드 -> 비교 -> 갱신의 전체 과정 검증
 */

import { test, expect } from '../helpers/setup';
import {
  loadManifest,
  cacheFileExists,
  loadCacheFile,
  listAllCacheFiles,
  calculateCacheStats,
  cacheKeyExistsInManifest,
} from '../helpers/cache-helpers';
import { fetchAPI, API_ENDPOINTS } from '../helpers/api-helpers';

test.describe('Integration: 캐시 시스템 전체 플로우', () => {
  test('캐시 매니페스트가 존재하고 모든 캐시 파일이 등록되어 있다', async () => {
    const manifest = await loadManifest();
    
    expect(manifest).not.toBeNull();
    
    if (manifest) {
      expect(manifest).toHaveProperty('version');
      expect(manifest).toHaveProperty('buildTime');
      expect(manifest).toHaveProperty('totalEndpoints');
      
      // 주요 엔드포인트가 매니페스트에 등록되어 있는지 확인
      expect(cacheKeyExistsInManifest(manifest, 'main', 'news')).toBe(true);
      expect(cacheKeyExistsInManifest(manifest, 'main', 'notice')).toBe(true);
      expect(cacheKeyExistsInManifest(manifest, 'tier', 'reroll')).toBe(true);
    }
  });

  test('모든 캐시 파일이 존재하고 유효한 구조를 가진다', async () => {
    const manifest = await loadManifest();
    
    if (manifest) {
      const cacheKeys = [
        'main/news.json',
        'main/notice.json',
        'tier/reroll.json',
        'tier/keyword.json',
      ];

      for (const key of cacheKeys) {
        const exists = await cacheFileExists(key);
        expect(exists).toBe(true);

        const cache = await loadCacheFile(key);
        expect(cache).not.toBeNull();
        expect(cache).toHaveProperty('data');
      }
    }
  });

  test('캐시 통계가 정확하게 계산된다', async () => {
    const stats = await calculateCacheStats();
    
    expect(stats).toHaveProperty('totalFiles');
    expect(stats).toHaveProperty('totalSize');
    expect(stats.totalFiles).toBeGreaterThan(0);
    expect(stats.totalSize).toBeGreaterThan(0);
  });

  test('캐시 데이터와 API 데이터가 일치한다', async () => {
    const cache = await loadCacheFile('main/news.json');
    const apiData = await fetchAPI(API_ENDPOINTS.NEWS);
    
    expect(cache).not.toBeNull();
    
    if (cache) {
      // 데이터 길이가 같은지 확인
      expect(cache.data.length).toBe(apiData.length);
      
      // 첫 번째 아이템의 주요 필드가 같은지 확인
      if (cache.data.length > 0 && apiData.length > 0) {
        expect(cache.data[0].title).toBe(apiData[0].title);
        expect(cache.data[0].url).toBe(apiData[0].url);
      }
    }
  });
});
