/**
 * 캐시 시스템 테스트 헬퍼 함수들
 * 빌드 시점 캐싱 시스템 검증을 위한 유틸리티
 */

import fs from 'fs/promises';
import path from 'path';

/**
 * 캐시 파일 인터페이스
 */
export interface CacheFile<T> {
  version: string;
  endpoint: string;
  timestamp: string;
  hash: string;
  data: T;
}

/**
 * 캐시 매니페스트 인터페이스
 */
export interface CacheManifest {
  version: string;
  buildTime: string;
  environment: string;
  apiBaseUrl: string;
  caches: Record<string, {
    endpoint: string;
    status: 'success' | 'failed';
    timestamp: string;
    hash?: string;
    error?: string;
    size?: number;
  }>;
}

/**
 * 캐시 디렉토리 경로
 */
export const CACHE_DIR = path.join(process.cwd(), 'public', 'api-cache');

/**
 * 캐시 파일 존재 여부 확인
 */
export async function cacheFileExists(cachePath: string): Promise<boolean> {
  try {
    const fullPath = path.join(CACHE_DIR, cachePath);
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * 캐시 파일 로드
 */
export async function loadCacheFile<T>(cachePath: string): Promise<CacheFile<T> | null> {
  try {
    const fullPath = path.join(CACHE_DIR, cachePath);
    const content = await fs.readFile(fullPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Failed to load cache file: ${cachePath}`, error);
    return null;
  }
}

/**
 * 캐시 매니페스트 로드
 */
export async function loadManifest(): Promise<CacheManifest | null> {
  try {
    const manifestPath = path.join(CACHE_DIR, 'manifest.json');
    const content = await fs.readFile(manifestPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Failed to load manifest', error);
    return null;
  }
}

/**
 * 캐시 데이터 비교
 */
export function compareCacheData<T>(cached: T, fresh: T): boolean {
  return JSON.stringify(cached) === JSON.stringify(fresh);
}

/**
 * 캐시 해시 검증
 */
export function validateCacheHash(cacheFile: CacheFile<unknown>): boolean {
  const calculatedHash = require('crypto')
    .createHash('sha256')
    .update(JSON.stringify(cacheFile.data))
    .digest('hex');
  
  return calculatedHash === cacheFile.hash;
}

/**
 * 모든 캐시 파일 목록 조회
 */
export async function listAllCacheFiles(): Promise<string[]> {
  const files: string[] = [];
  
  async function scanDir(dir: string, prefix: string = ''): Promise<void> {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.join(prefix, entry.name);
      
      if (entry.isDirectory()) {
        await scanDir(fullPath, relativePath);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        files.push(relativePath);
      }
    }
  }
  
  await scanDir(CACHE_DIR);
  return files;
}

/**
 * 캐시 통계 계산
 */
export async function calculateCacheStats(): Promise<{
  totalFiles: number;
  totalSize: number;
  successCount: number;
  failedCount: number;
}> {
  const manifest = await loadManifest();
  
  if (!manifest) {
    return { totalFiles: 0, totalSize: 0, successCount: 0, failedCount: 0 };
  }
  
  const caches = Object.values(manifest.caches);
  const successCount = caches.filter(c => c.status === 'success').length;
  const failedCount = caches.filter(c => c.status === 'failed').length;
  const totalSize = caches.reduce((sum, c) => sum + (c.size || 0), 0);
  
  return {
    totalFiles: caches.length,
    totalSize,
    successCount,
    failedCount,
  };
}

/**
 * 특정 캐시 키가 매니페스트에 존재하는지 확인
 */
export async function cacheKeyExistsInManifest(cacheKey: string): Promise<boolean> {
  const manifest = await loadManifest();
  return manifest ? cacheKey in manifest.caches : false;
}

/**
 * 캐시 파일 크기 조회 (bytes)
 */
export async function getCacheFileSize(cachePath: string): Promise<number> {
  try {
    const fullPath = path.join(CACHE_DIR, cachePath);
    const stats = await fs.stat(fullPath);
    return stats.size;
  } catch {
    return 0;
  }
}
