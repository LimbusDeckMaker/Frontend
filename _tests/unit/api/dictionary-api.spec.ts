/**
 * Unit Test: Dictionary API 함수
 * getIdentityDetail, getEgoDetail 등 개별 함수 테스트
 */

import { test, expect } from '../../helpers/setup';
import { API_ENDPOINTS, fetchAPI } from '../../helpers/api-helpers';

test.describe('Unit: Dictionary API 함수', () => {
  test('getIdentityDetail - 인격 상세 데이터 구조 검증', async () => {
    const testId = 1;
    const result = await fetchAPI(`${API_ENDPOINTS.IDENTITY_DETAIL}/${testId}`);
    
    expect(result).not.toBeNull();
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('character');
    expect(result).toHaveProperty('name');
    expect(result.id).toBe(testId);
  });

  test('getEgoDetail - E.G.O 상세 데이터 구조 검증', async () => {
    const testId = 1;
    const result = await fetchAPI(`${API_ENDPOINTS.EGO_DETAIL}/${testId}`);
    
    expect(result).not.toBeNull();
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('character');
    expect(result).toHaveProperty('name');
  });

  test('getIdentityAll - 전체 인격 목록 데이터 검증', async () => {
    const result = await fetchAPI(API_ENDPOINTS.IDENTITY_ALL);
    
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    
    if (result.length > 0) {
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('name');
    }
  });
});
