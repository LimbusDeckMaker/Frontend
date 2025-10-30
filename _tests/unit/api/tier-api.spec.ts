/**
 * Unit Test: Tier API 함수
 * getRerollTier, getKeywordTier 함수의 개별 테스트
 */

import { test, expect } from '../../helpers/setup';
import { API_ENDPOINTS, fetchAPI } from '../../helpers/api-helpers';

test.describe('Unit: Tier API 함수', () => {
  test('getRerollTier - 리롤 티어 데이터 구조 검증', async () => {
    const result = await fetchAPI(API_ENDPOINTS.REROLL_TIER);
    
    expect(Array.isArray(result)).toBe(true);
    
    if (result.length > 0) {
      const item = result[0];
      expect(item).toHaveProperty('identityId');
      expect(item).toHaveProperty('identityName');
      expect(item).toHaveProperty('grade');
      expect(typeof item.identityId).toBe('number');
      expect(typeof item.grade).toBe('string');
    }
  });

  test('getKeywordTier - 키워드 티어 데이터 구조 검증', async () => {
    const result = await fetchAPI(API_ENDPOINTS.KEYWORD_TIER);
    
    expect(Array.isArray(result)).toBe(true);
    
    if (result.length > 0) {
      const item = result[0];
      expect(item).toHaveProperty('identityId');
      expect(item).toHaveProperty('keywordType');
      expect(Array.isArray(item.keywordType)).toBe(true);
    }
  });
});
