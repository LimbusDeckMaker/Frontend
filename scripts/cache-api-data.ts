// scripts/cache-api-data.ts
// 빌드 시점에 모든 API 데이터를 캐싱하는 스크립트

import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import https from "https";
import http from "http";

// 타입 정의
interface CacheFile<T> {
  version: string;
  endpoint: string;
  timestamp: string;
  hash: string;
  data: T;
}

interface CacheManifest {
  version: string;
  buildTime: string;
  environment: string;
  apiBaseUrl: string;
  caches: Record<
    string,
    {
      endpoint: string;
      status: "success" | "failed";
      timestamp: string;
      hash?: string;
      error?: string;
      size?: number;
    }
  >;
}

// 환경 변수
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const CACHE_DIR = path.join(process.cwd(), "public", "api-cache");
const CACHE_VERSION = "1.0.0";

// 통계
const stats = {
  total: 0,
  success: 0,
  failed: 0,
  startTime: Date.now(),
};

// 유틸리티: 해시 생성
function createHash(data: any): string {
  return crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

// 유틸리티: 디렉토리 생성
async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

// 유틸리티: 캐시 파일 저장
async function saveCacheFile<T>(
  filePath: string,
  endpoint: string,
  data: T
): Promise<void> {
  const cacheData: CacheFile<T> = {
    version: CACHE_VERSION,
    endpoint,
    timestamp: new Date().toISOString(),
    hash: createHash(data),
    data,
  };

  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, JSON.stringify(cacheData, null, 2));

  const fileStats = await fs.stat(filePath);
  console.log(`Saved: ${filePath} (${(fileStats.size / 1024).toFixed(2)} KB)`);
}

// 유틸리티: HTTP GET 요청
function httpGet(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const client = parsedUrl.protocol === "https:" ? https : http;

    client
      .get(url, (res) => {
        let data = "";

        res.on("data", (chunk) => {
          data += chunk;
        });

        res.on("end", () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
          }
        });
      })
      .on("error", (err) => {
        reject(err);
      });
  });
}

// 유틸리티: Fetch with retry
async function fetchWithRetry<T>(
  url: string,
  maxRetries = 3,
  timeout = 10000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const data = await Promise.race([
        httpGet(url),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Timeout")), timeout)
        ),
      ]);

      return JSON.parse(data);
    } catch (error) {
      if (i === maxRetries - 1) throw error;

      const delay = Math.pow(2, i) * 1000;
      console.log(`  Retry ${i + 1}/${maxRetries} after ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error("Max retries reached");
}

// 메인 캐싱 함수
async function cacheApiEndpoint(
  cacheKey: string,
  endpoint: string,
  filePath: string
): Promise<void> {
  stats.total++;
  const url = `${API_BASE_URL}${endpoint}`;

  console.log(`\nFetching: ${cacheKey}`);
  console.log(`   URL: ${url}`);

  try {
    const data = await fetchWithRetry(url);
    await saveCacheFile(filePath, endpoint, data);
    stats.success++;

    return {
      status: "success" as const,
      endpoint,
      timestamp: new Date().toISOString(),
      hash: createHash(data),
      size: JSON.stringify(data).length,
    } as any;
  } catch (error) {
    stats.failed++;
    console.error(`Failed: ${cacheKey}`, error);

    return {
      status: "failed" as const,
      endpoint,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown error",
    } as any;
  }
}

// Step 1: Main 페이지 데이터 캐싱
async function cacheMainData(): Promise<Record<string, any>> {
  console.log("\nStep 1: Caching Main Page Data...");

  const results: Record<string, any> = {};

  results.news = await cacheApiEndpoint(
    "news",
    "/main/news",
    path.join(CACHE_DIR, "main", "news.json")
  );

  results.notice = await cacheApiEndpoint(
    "notice",
    "/board/notice",
    path.join(CACHE_DIR, "main", "notice.json")
  );

  results.youtube = await cacheApiEndpoint(
    "youtube",
    "/main/youtube",
    path.join(CACHE_DIR, "main", "youtube.json")
  );

  return results;
}

// Step 2: Tier 데이터 캐싱
async function cacheTierData(): Promise<Record<string, any>> {
  console.log("\nStep 2: Caching Tier Data...");

  const results: Record<string, any> = {};

  results.rerollTier = await cacheApiEndpoint(
    "rerollTier",
    "/dictionary/tier/identity/reroll",
    path.join(CACHE_DIR, "tier", "reroll.json")
  );

  results.keywordTier = await cacheApiEndpoint(
    "keywordTier",
    "/dictionary/tier/identity/keyword",
    path.join(CACHE_DIR, "tier", "keyword.json")
  );

  return results;
}

// Step 3: Identity 전체 리스트 캐싱
async function cacheIdentityList(): Promise<{ result: any; data: any[] }> {
  console.log("\nStep 3: Caching Identity List...");

  const endpoint =
    "/dictionary/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9";
  const filePath = path.join(CACHE_DIR, "identity", "all.json");

  stats.total++;
  const url = `${API_BASE_URL}${endpoint}`;

  console.log(`\nFetching: identityAll`);
  console.log(`   URL: ${url}`);

  try {
    const data = await fetchWithRetry<any[]>(url);
    await saveCacheFile(filePath, endpoint, data);
    stats.success++;

    return {
      result: {
        status: "success" as const,
        endpoint,
        timestamp: new Date().toISOString(),
        hash: createHash(data),
        size: JSON.stringify(data).length,
      },
      data,
    };
  } catch (error) {
    stats.failed++;
    console.error(`Failed: identityAll`, error);

    return {
      result: {
        status: "failed" as const,
        endpoint,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      data: [],
    };
  }
}

// Step 4: Identity 상세 정보 캐싱 (배치 처리)
async function cacheIdentityDetails(
  identities: any[]
): Promise<Record<string, any>> {
  console.log("\nStep 4: Caching Identity Details...");
  console.log(`   Total identities: ${identities.length}`);

  const results: Record<string, any> = {};
  const batchSize = 5; // 한 번에 5개씩 처리

  for (let i = 0; i < identities.length; i += batchSize) {
    const batch = identities.slice(i, i + batchSize);
    console.log(
      `\n   Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(
        identities.length / batchSize
      )}`
    );

    const batchPromises = batch.map(async (identity) => {
      const id = identity.id;
      const result = await cacheApiEndpoint(
        `identity-${id}`,
        `/dictionary/identity/${id}`,
        path.join(CACHE_DIR, "identity", "details", `${id}.json`)
      );
      results[`identity-${id}`] = result;
    });

    await Promise.allSettled(batchPromises);

    // 배치 사이에 짧은 딜레이
    if (i + batchSize < identities.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return results;
}

// Step 5: E.G.O 전체 리스트 캐싱
async function cacheEgoList(): Promise<{ result: any; data: any[] }> {
  console.log("\nStep 5: Caching E.G.O List...");

  const endpoint = "/dictionary/ego";
  const filePath = path.join(CACHE_DIR, "ego", "all.json");

  stats.total++;
  const url = `${API_BASE_URL}${endpoint}`;

  console.log(`\nFetching: egoAll`);
  console.log(`   URL: ${url}`);

  try {
    const data = await fetchWithRetry<any[]>(url);
    await saveCacheFile(filePath, endpoint, data);
    stats.success++;

    return {
      result: {
        status: "success" as const,
        endpoint,
        timestamp: new Date().toISOString(),
        hash: createHash(data),
        size: JSON.stringify(data).length,
      },
      data,
    };
  } catch (error) {
    stats.failed++;
    console.error(`Failed: egoAll`, error);

    return {
      result: {
        status: "failed" as const,
        endpoint,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      data: [],
    };
  }
}

// Step 6: E.G.O 상세 정보 캐싱
async function cacheEgoDetails(egos: any[]): Promise<Record<string, any>> {
  console.log("\nStep 6: Caching E.G.O Details...");
  console.log(`   Total E.G.O: ${egos.length}`);

  const results: Record<string, any> = {};
  const batchSize = 5;

  for (let i = 0; i < egos.length; i += batchSize) {
    const batch = egos.slice(i, i + batchSize);
    console.log(
      `\n   Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(
        egos.length / batchSize
      )}`
    );

    const batchPromises = batch.map(async (ego) => {
      const id = ego.id;
      const result = await cacheApiEndpoint(
        `ego-${id}`,
        `/dictionary/ego/${id}`,
        path.join(CACHE_DIR, "ego", "details", `${id}.json`)
      );
      results[`ego-${id}`] = result;
    });

    await Promise.allSettled(batchPromises);

    if (i + batchSize < egos.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return results;
}

// Step 7: Passive 데이터 캐싱
async function cachePassiveData(): Promise<any> {
  console.log("\nStep 7: Caching Passive Data...");

  return await cacheApiEndpoint(
    "passive",
    "/dictionary/skill/6",
    path.join(CACHE_DIR, "passive", "all.json")
  );
}

// 매니페스트 생성 및 저장
async function saveManifest(allResults: Record<string, any>): Promise<void> {
  console.log("\nGenerating manifest...");

  const manifest: CacheManifest = {
    version: CACHE_VERSION,
    buildTime: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    apiBaseUrl: API_BASE_URL,
    caches: allResults,
  };

  const manifestPath = path.join(CACHE_DIR, "manifest.json");
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(`Manifest saved: ${manifestPath}`);
}

// 최종 통계 출력
function printStats(): void {
  const duration = ((Date.now() - stats.startTime) / 1000).toFixed(2);
  const successRate = ((stats.success / stats.total) * 100).toFixed(1);

  console.log("\n" + "=".repeat(60));
  console.log("CACHE BUILD STATISTICS");
  console.log("=".repeat(60));
  console.log(`Success: ${stats.success}`);
  console.log(`Failed: ${stats.failed}`);
  console.log(`Total: ${stats.total}`);
  console.log(`Success Rate: ${successRate}%`);
  console.log(`Duration: ${duration}s`);
  console.log("=".repeat(60) + "\n");
}

// 메인 실행 함수
async function main() {
  console.log("Starting API Cache Build Process...");
  console.log(`   API Base URL: ${API_BASE_URL}`);
  console.log(`   Cache Directory: ${CACHE_DIR}`);
  console.log(`   Cache Version: ${CACHE_VERSION}`);

  const allResults: Record<string, any> = {};

  try {
    // Step 1: Main 데이터
    const mainResults = await cacheMainData();
    Object.assign(allResults, mainResults);

    // Step 2: Tier 데이터
    const tierResults = await cacheTierData();
    Object.assign(allResults, tierResults);

    // Step 3: Identity 리스트
    const { result: identityListResult, data: identities } =
      await cacheIdentityList();
    allResults.identityAll = identityListResult;

    // Step 4: Identity 상세 정보
    if (identities.length > 0) {
      const identityDetailResults = await cacheIdentityDetails(identities);
      Object.assign(allResults, identityDetailResults);
    }

    // Step 5: E.G.O 리스트
    const { result: egoListResult, data: egos } = await cacheEgoList();
    allResults.egoAll = egoListResult;

    // Step 6: E.G.O 상세 정보
    if (egos.length > 0) {
      const egoDetailResults = await cacheEgoDetails(egos);
      Object.assign(allResults, egoDetailResults);
    }

    // Step 7: Passive 데이터
    allResults.passive = await cachePassiveData();

    // 매니페스트 생성
    await saveManifest(allResults);

    // 통계 출력
    printStats();

    console.log("Cache build completed successfully!\n");
    process.exit(0);
  } catch (error) {
    console.error("\nCache build failed:", error);
    printStats();
    process.exit(1);
  }
}

// 실행
main();
