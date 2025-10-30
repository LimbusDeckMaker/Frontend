/**
 * Unit Test: 캐시 파일 검증
 * 개별 캐시 파일의 존재 및 구조 검증
 */

import { test, expect } from '../../helpers/setup';
import {
  cacheFileExists,
  loadCacheFile,
  validateCacheHash,
  getCacheFileSize,
} from '../../helpers/cache-helpers';

test.describe('Unit: 캐시 파일 검증', () => {
  test('뉴스 캐시 파일이 존재한다', async () => {
    const exists = await cacheFileExists('main/news.json');
    expect(exists).toBe(true);
  });

  test('공지사항 캐시 파일이 존재한다', async () => {
    const exists = await cacheFileExists('main/notice.json');
    expect(exists).toBe(true);
  });

  test('리롤 티어 캐시 파일이 존재한다', async () => {
    const exists = await cacheFileExists('tier/reroll.json');
    expect(exists).toBe(true);
  });

  test('캐시 파일이 올바른 구조를 가진다', async () => {
    const cache = await loadCacheFile('main/news.json');
    
    expect(cache).not.toBeNull();
    if (cache) {
      expect(cache).toHaveProperty('version');
      expect(cache).toHaveProperty('timestamp');
      expect(cache).toHaveProperty('hash');
      expect(cache).toHaveProperty('data');
    }
  });

  test('캐시 해시가 유효하다', async () => {
    const cache = await loadCacheFile('main/news.json');
    
    if (cache) {
      const isValid = validateCacheHash(cache);
      expect(isValid).toBe(true);
    }
  });
});
