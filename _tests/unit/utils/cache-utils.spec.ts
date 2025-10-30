/**
 * Unit Test: 캐시 유틸리티 함수
 * cacheUtils.ts의 개별 함수 테스트
 */

import { test, expect } from '../../helpers/setup';
import {
  loadCacheFile,
  compareCacheData,
  getCacheFileSize,
} from '../../helpers/cache-helpers';

test.describe('Unit: 캐시 유틸리티 함수', () => {
  test('loadCacheFile - 캐시 파일을 정상적으로 로드한다', async () => {
    const cache = await loadCacheFile('main/news.json');
    
    expect(cache).not.toBeNull();
    expect(cache).toHaveProperty('data');
  });

  test('compareCacheData - 동일한 데이터는 같다고 판단한다', async () => {
    const data1 = { id: 1, name: 'test' };
    const data2 = { id: 1, name: 'test' };
    
    const result = compareCacheData(data1, data2);
    expect(result).toBe(true);
  });

  test('compareCacheData - 다른 데이터는 다르다고 판단한다', async () => {
    const data1 = { id: 1, name: 'test1' };
    const data2 = { id: 1, name: 'test2' };
    
    const result = compareCacheData(data1, data2);
    expect(result).toBe(false);
  });

  test('getCacheFileSize - 파일 크기를 반환한다', async () => {
    const size = await getCacheFileSize('main/news.json');
    
    expect(size).toBeGreaterThan(0);
    expect(typeof size).toBe('number');
  });
});
