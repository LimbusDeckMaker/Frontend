/**
 * 테스트 환경 설정 헬퍼
 */

import { test as base } from '@playwright/test';
import dotenv from 'dotenv';

// 환경 변수 로드
dotenv.config({ path: '.env.test.local' });

/**
 * 테스트 픽스처 확장
 */
export const test = base.extend({
  // 필요한 경우 커스텀 픽스처 추가 가능
});

export { expect } from '@playwright/test';

/**
 * 테스트 환경 검증
 */
export function validateTestEnvironment(): void {
  const requiredEnvVars = [
    'NEXT_PUBLIC_API_URL',
  ];
  
  const missingVars = requiredEnvVars.filter(
    varName => !process.env[varName]
  );
  
  if (missingVars.length > 0) {
    console.warn(
      `Warning: Missing environment variables: ${missingVars.join(', ')}`
    );
  }
}

/**
 * 테스트 전 공통 설정
 */
export async function setupTest(): Promise<void> {
  validateTestEnvironment();
}

/**
 * 테스트 후 정리
 */
export async function teardownTest(): Promise<void> {
  // 필요한 경우 정리 작업 수행
}
