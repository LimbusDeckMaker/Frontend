import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright 설정 파일
 * API 통합 테스트 및 E2E 테스트를 위한 설정
 */
export default defineConfig({
  // 테스트 파일 위치
  testDir: './_tests',
  
  // 테스트 타임아웃 (30초)
  timeout: 30000,
  
  // 각 테스트는 완전히 독립적으로 실행
  fullyParallel: true,
  
  // CI에서 실패 시 재시도하지 않음
  forbidOnly: !!process.env.CI,
  
  // 재시도 설정
  retries: process.env.CI ? 2 : 0,
  
  // 병렬 실행 워커 수
  workers: process.env.CI ? 1 : undefined,
  
  // 리포터 설정
  reporter: [
    ['html'],
    ['list'],
  ],
  
  // 모든 테스트에 적용되는 기본 설정
  use: {
    // 기본 URL (API 테스트용)
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://baslimbus.store',
    
    // 테스트 실패 시 스크린샷 촬영
    screenshot: 'only-on-failure',
    
    // 테스트 실패 시 비디오 녹화
    video: 'retain-on-failure',
    
    // 테스트 트레이스 (디버깅용)
    trace: 'on-first-retry',
  },

  // 테스트 프로젝트 설정 (브라우저별)
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    
    // API 테스트는 브라우저가 필요 없으므로 chromium만 사용
    // E2E 테스트가 필요한 경우 아래 주석 해제
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],

  // 개발 서버 설정 (E2E 테스트용)
  // API 테스트만 하는 경우 주석 처리 가능
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
