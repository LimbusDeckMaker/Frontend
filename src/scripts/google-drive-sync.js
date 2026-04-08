// Google Drive 실시간 동기화 모듈
import { google } from "googleapis";
import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);

const SINNERS_DRIVE_FOLDER_ID = "1cPu9VqNXsrnYO22vLHqrOMudcpaFSDOo"; // Sinners 폴더 ID
const LOCAL_SINNERS_PATH = path.join(process.cwd(), "public/assets/drive/sinners");

/** API 인격 폴더명: `identityNameEn` 우선, 없으면 `nameEn`, 마지막으로 `name` */
function pickIdentityNameEn(row) {
  const v =
    row.identityNameEn ??
    row.nameEn ??
    row.identityNameEN ??
    row.name;
  return typeof v === "string" ? v.trim() : "";
}

/** API 캐릭터(영문) 폴더명 */
function pickCharacterNameEn(row) {
  const v = row.characterNameEn ?? row.characterName ?? row.characterEn;
  return typeof v === "string" ? v.trim() : "";
}

function normalizeFolderName(s) {
  return String(s).trim().replace(/\s+/g, " ");
}

function findDriveIdentityFolder(driveTree, sinnerEn, identityEn) {
  const list = driveTree[sinnerEn];
  if (!list?.length) return null;
  const want = normalizeFolderName(identityEn);
  return (
    list.find((f) => normalizeFolderName(f.name) === want) ?? null
  );
}

function parseCliArgs(argv) {
  const out = {
    mode: "api",
    n: 5,
    force: false,
    help: false,
  };
  const a = [...argv];
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    if (x === "--help" || x === "-h") out.help = true;
    else if (x === "--mode") out.mode = a[++i] ?? "api";
    else if (x === "-n" || x === "--n") {
      const v = parseInt(a[++i], 10);
      out.n = Number.isFinite(v) && v > 0 ? v : 5;
    } else if (x === "--force") out.force = true;
  }
  return out;
}

function printHelp() {
  console.log(`
Google Drive → public/assets/drive/sinners 동기화

사용법:
  node src/scripts/google-drive-sync.js [옵션]

옵션:
  --mode <값>   동기 방식 (기본: api)
      api        API(/dictionary/identity)의 identityNameEn·nameEn + characterNameEn 기준으로
                 Drive 폴더와 매칭 후, 로컬에 없는 파일만 받음 (--force 시 전부 덮어씀)
      drive-all  Drive 폴더 전수 순회 (기존 방식, API 미사용)
      recent     Drive에서 modifiedTime이 가장 최근인 인격 폴더 1개만
      recent-n   Drive에서 수정 시각 최신 순 상위 n개 (-n 으로 개수)

  -n, --n <숫자>  --mode recent-n 일 때 개수 (기본 5). recent 에서는 무시.

  --force       이미 로컬에 있어돈다시 다운로드(덮어쓰기)

  --help, -h    도움말

환경 변수:
  NEXT_PUBLIC_API_URL   (--mode api 일 때 필수)
  GOOGLE_SERVICE_ACCOUNT_KEY 또는 OAuth (.google-drive-token.json)

예:
  npm run google-drive-sync -- --mode api
  npm run google-drive-sync -- --mode recent
  npm run google-drive-sync -- --mode recent-n -n 3
  npm run google-drive-sync -- --mode api --force
`);
}

async function fetchIdentityListFromApi() {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!base) {
    throw new Error("NEXT_PUBLIC_API_URL 이 .env 에 없습니다.");
  }
  const uri = `${base}/dictionary/identity?minSpeed=1&maxSpeed=9&minWeight=1&maxWeight=9`;
  const response = await fetch(uri, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`identity API HTTP ${response.status}`);
  }
  const raw = await response.json();
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.content)) return raw.content;
  throw new Error("API 응답이 배열이 아닙니다.");
}

class GoogleDriveSync {
  constructor() {
    this.drive = null;
  }

  // Google Drive API 초기화
  async initialize() {
    try {
      let auth = null;

      // 1) 서비스 계정 우선 (브라우저 없이 동작)
      const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
      if (serviceAccountKey) {
        try {
          const credentials = typeof serviceAccountKey === "string"
            ? JSON.parse(serviceAccountKey)
            : serviceAccountKey;
          auth = new google.auth.GoogleAuth({
            credentials,
            scopes: ["https://www.googleapis.com/auth/drive.readonly"],
          });
          console.log("🔑 서비스 계정 인증 사용 (Drive 폴더가 서비스 계정 이메일과 공유되어 있어야 함)");
        } catch (e) {
          console.warn("⚠️ GOOGLE_SERVICE_ACCOUNT_KEY 파싱 실패:", e.message);
        }
      }

      // 2) OAuth 토큰 (서비스 계정 없을 때)
      if (!auth) {
        const oauth2Client = new google.auth.OAuth2(
          process.env.GOOGLE_CLIENT_ID,
          process.env.GOOGLE_CLIENT_SECRET,
          "http://localhost:3000/oauth2callback"
        );
        const tokenPath = path.join(process.cwd(), ".google-drive-token.json");
        if (fs.existsSync(tokenPath)) {
          const token = JSON.parse(fs.readFileSync(tokenPath, "utf8"));
          oauth2Client.setCredentials(token);
          auth = oauth2Client;
          console.log("🔑 OAuth 토큰 인증 사용");
        }
      }

      if (!auth) {
        console.error("❌ 인증 실패. 다음 중 하나를 설정하세요:");
        console.error("  1) .env에 GOOGLE_SERVICE_ACCOUNT_KEY (Drive 폴더를 서비스 계정 이메일과 공유)");
        console.error("  2) .env에 GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET + OAuth 인증 후 .google-drive-token.json");
        return false;
      }

      this.drive = google.drive({ version: "v3", auth });
      return true;
    } catch (error) {
      console.error("❌ Google Drive API 초기화 실패:", error.message);
      return false;
    }
  }

  // 특정 폴더의 파일 및 하위 폴더 목록 가져오기 (페이지네이션 포함)
  async listFolder(folderId) {
    try {
      const allFiles = [];
      let pageToken = null;

      do {
        const response = await this.drive.files.list({
          q: `'${folderId}' in parents and trashed=false`,
          fields: "nextPageToken, files(id, name, mimeType, modifiedTime, size)",
          orderBy: "folder,name",
          pageSize: 1000,
          pageToken: pageToken || undefined,
        });

        allFiles.push(...(response.data.files || []));
        pageToken = response.data.nextPageToken;
      } while (pageToken);

      return allFiles;
    } catch (error) {
      console.error(`폴더 목록 가져오기 실패 (${folderId}):`, error.message);
      return [];
    }
  }

  // Sinner별 Identity 목록 가져오기
  async getSinnerIdentities() {
    try {
      console.log("📂 Google Drive에서 Sinner 목록 가져오는 중...");

      // Sinners 폴더 하위의 모든 Sinner 폴더 가져오기
      const sinnerFolders = await this.listFolder(SINNERS_DRIVE_FOLDER_ID);
      const identities = {};

      for (const sinner of sinnerFolders) {
        if (sinner.mimeType === "application/vnd.google-apps.folder") {
          console.log(`  📁 ${sinner.name} 확인 중...`);

          // 각 Sinner 폴더의 하위 Identity 폴더 가져오기
          const identityFolders = await this.listFolder(sinner.id);
          identities[sinner.name] = identityFolders
            .filter((f) => f.mimeType === "application/vnd.google-apps.folder")
            .map((f) => ({
              name: f.name,
              id: f.id,
              modifiedTime: f.modifiedTime,
            }));
        }
      }

      console.log(`✅ ${Object.keys(identities).length}명의 Sinner 확인 완료`);
      return identities;
    } catch (error) {
      console.error("❌ Sinner 목록 가져오기 실패:", error.message);
      return {};
    }
  }

  /**
   * Drive 전체 인격 폴더를 평탄화 후 modifiedTime 기준 정렬 (최신 먼저)
   */
  flattenDriveIdentitiesSorted(driveTree) {
    const flat = [];
    for (const [sinner, identityList] of Object.entries(driveTree)) {
      for (const identity of identityList) {
        const t = identity.modifiedTime
          ? new Date(identity.modifiedTime).getTime()
          : 0;
        flat.push({
          sinner,
          name: identity.name,
          id: identity.id,
          modifiedTime: identity.modifiedTime,
          _t: t,
        });
      }
    }
    flat.sort((a, b) => b._t - a._t);
    return flat;
  }

  // 폴더 내 모든 이미지 파일 재귀 수집 (하위 폴더 포함)
  async collectImageFilesRecursive(folderId, subPath = "") {
    const items = await this.listFolder(folderId);
    const imageFiles = [];

    for (const item of items) {
      if (item.mimeType === "application/vnd.google-apps.folder") {
        const nested = await this.collectImageFilesRecursive(
          item.id,
          subPath ? `${subPath}/${item.name}` : item.name
        );
        imageFiles.push(...nested);
      } else if (
        item.mimeType?.startsWith("image/") ||
        /\.(png|jpg|jpeg|webp|gif|svg|bmp|ico)$/i.test(item.name)
      ) {
        imageFiles.push({ ...item, subPath });
      }
    }
    return imageFiles;
  }

  /**
   * 특정 Identity 폴더의 파일 다운로드 (하위 폴더 포함)
   * @param {{ force?: boolean }} opts force면 로컬에 있어도 다시 받음
   */
  async downloadIdentityFiles(sinner, identity, identityFolderId, opts = {}) {
    const force = Boolean(opts.force);
    try {
      console.log(`\n📥 "${sinner} - ${identity}" 다운로드 중...${force ? " (--force)" : ""}`);

      // Identity 폴더 + 하위 폴더에서 모든 이미지 수집
      const imageFiles = await this.collectImageFilesRecursive(identityFolderId);

      if (imageFiles.length === 0) {
        console.log("⚠️  이미지 파일이 없습니다.");
        return 0;
      }

      // 로컬 저장 경로 생성 (API nameEn / characterNameEn 과 동일한 세그먼트)
      const localPath = path.join(LOCAL_SINNERS_PATH, sinner, identity);
      fs.mkdirSync(localPath, { recursive: true });

      let downloadedCount = 0;

      for (const file of imageFiles) {
        try {
          const fileDir = file.subPath
            ? path.join(localPath, file.subPath)
            : localPath;
          fs.mkdirSync(fileDir, { recursive: true });
          const destPath = path.join(fileDir, file.name);

          if (!force && fs.existsSync(destPath)) {
            console.log(`  ⏭️  ${file.name} (이미 있음)`);
            continue;
          }

          // 파일 다운로드
          const dest = fs.createWriteStream(destPath);
          const response = await this.drive.files.get(
            { fileId: file.id, alt: "media" },
            { responseType: "stream" }
          );

          await pipeline(response.data, dest);
          downloadedCount++;
          console.log(`  ✅ ${file.name} (${this.formatFileSize(file.size)})`);
        } catch (error) {
          console.error(`  ❌ ${file.name} 다운로드 실패:`, error.message);
        }
      }

      console.log(
        `\n📊 다운로드 완료: ${downloadedCount}개 / 전체 ${imageFiles.length}개`
      );
      return downloadedCount;
    } catch (error) {
      console.error("❌ 파일 다운로드 실패:", error.message);
      return 0;
    }
  }

  // 파일 크기 포맷팅
  formatFileSize(bytes) {
    if (!bytes) return "알 수 없음";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  /**
   * API identityNameEn/nameEn + characterNameEn 과 Drive 폴더명 매칭 후 동기화
   */
  async syncFromApi({ force = false } = {}) {
    console.log("📡 API에서 인격 목록 로드 (identityNameEn / nameEn 기준)...");
    const rows = await fetchIdentityListFromApi();
    console.log(`   ${rows.length}건`);

    const driveTree = await this.getSinnerIdentities();
    let totalDownloaded = 0;
    let matched = 0;
    let skippedNoFolder = 0;

    for (const row of rows) {
      const identityEn = pickIdentityNameEn(row);
      const sinnerEn = pickCharacterNameEn(row);
      if (!identityEn || !sinnerEn) {
        continue;
      }

      const hit = findDriveIdentityFolder(driveTree, sinnerEn, identityEn);
      if (!hit) {
        console.warn(
          `⚠️  Drive에 폴더 없음 (API 기준): ${sinnerEn} / ${identityEn} (id=${row.id ?? "?"})`
        );
        skippedNoFolder++;
        continue;
      }
      matched++;
      const n = await this.downloadIdentityFiles(
        sinnerEn,
        identityEn,
        hit.id,
        { force }
      );
      totalDownloaded += n;
    }

    console.log(
      `\n🎉 API 동기화 완료. Drive 매칭 ${matched}건, Drive 없음 ${skippedNoFolder}건, 새로 받은 파일 ${totalDownloaded}개`
    );
    return totalDownloaded;
  }

  /** Drive 폴더만 전수 순회 (기존 동작) */
  async syncAllSinnersDriveOnly({ force = false } = {}) {
    try {
      const identities = await this.getSinnerIdentities();
      let totalDownloaded = 0;

      for (const [sinner, identityList] of Object.entries(identities)) {
        console.log(`\n🔄 ${sinner} 동기화 중...`);

        for (const identity of identityList) {
          const downloaded = await this.downloadIdentityFiles(
            sinner,
            identity.name,
            identity.id,
            { force }
          );
          totalDownloaded += downloaded;
        }
      }

      console.log(`\n🎉 전체 동기화 완료! ${totalDownloaded}개 파일 다운로드됨`);
      return totalDownloaded;
    } catch (error) {
      console.error("❌ 전체 동기화 실패:", error.message);
      return 0;
    }
  }

  /**
   * Drive 수정 시각 기준 최신 n개 인격만
   */
  async syncRecentFromDrive({ n = 1, force = false } = {}) {
    const identities = await this.getSinnerIdentities();
    const flat = this.flattenDriveIdentitiesSorted(identities);
    const take = flat.slice(0, Math.max(1, n));
    if (take.length === 0) {
      console.log("❌ Drive 인격 폴더가 없습니다.");
      return 0;
    }
    console.log(
      `📌 Drive 수정 시각 최신 ${take.length}개: ${take.map((x) => `${x.sinner}/${x.name}`).join(", ")}`
    );
    let total = 0;
    for (const item of take) {
      total += await this.downloadIdentityFiles(
        item.sinner,
        item.name,
        item.id,
        { force }
      );
    }
    console.log(`\n🎉 recent 동기화 완료. 총 ${total}개 파일`);
    return total;
  }
}

// CLI 진입점
async function main() {
  const argv = process.argv.slice(2);
  const cli = parseCliArgs(argv);
  if (cli.help) {
    printHelp();
    process.exit(0);
  }

  const sync = new GoogleDriveSync();
  const ok = await sync.initialize();
  if (!ok) {
    process.exit(1);
  }

  try {
    if (cli.mode === "drive-all") {
      await sync.syncAllSinnersDriveOnly({ force: cli.force });
    } else if (cli.mode === "recent") {
      await sync.syncRecentFromDrive({ n: 1, force: cli.force });
    } else if (cli.mode === "recent-n") {
      await sync.syncRecentFromDrive({ n: cli.n, force: cli.force });
    } else if (cli.mode === "api") {
      await sync.syncFromApi({ force: cli.force });
    } else {
      console.error(`알 수 없는 --mode: ${cli.mode}`);
      printHelp();
      process.exit(1);
    }
  } catch (e) {
    console.error("❌", e.message || e);
    process.exit(1);
  }
}

if (process.argv[1] === __filename) {
  main();
}

export default GoogleDriveSync;
