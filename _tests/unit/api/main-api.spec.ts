/**
 * Unit Test: Main API 함수
 * fetchNews, fetchNotice, fetchYoutube 함수의 개별 테스트
 */

import { test, expect } from '../../helpers/setup';
import { API_ENDPOINTS, fetchAPI } from '../../helpers/api-helpers';

test.describe('Unit: Main API 함수', () => {
  test('fetchNews - 뉴스 데이터 구조 검증', async () => {
    const result = await fetchAPI(API_ENDPOINTS.NEWS);
    
    expect(Array.isArray(result)).toBe(true);
    
    if (result.length > 0) {
      const item = result[0];
      expect(item).toHaveProperty('title');
      expect(item).toHaveProperty('url');
      expect(typeof item.title).toBe('string');
      expect(typeof item.url).toBe('string');
    }
  });

  test('fetchNotice - 공지사항 데이터 구조 검증', async () => {
    const result = await fetchAPI(API_ENDPOINTS.NOTICE);
    
    expect(Array.isArray(result)).toBe(true);
    
    if (result.length > 0) {
      const item = result[0];
      expect(item).toHaveProperty('title');
      expect(typeof item.title).toBe('string');
    }
  });

  test('fetchYoutube - 유튜브 데이터 구조 검증', async () => {
    const result = await fetchAPI(API_ENDPOINTS.YOUTUBE);
    
    expect(result).not.toBeNull();
    expect(result).toHaveProperty('youtubeId');
    expect(typeof result.youtubeId).toBe('string');
  });
});
