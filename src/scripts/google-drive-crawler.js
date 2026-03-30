// AI 기반 나무위키 크롤러 with Google Drive 연동
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Anthropic from "@anthropic-ai/sdk";
import readline from "readline";
import dotenv from "dotenv";
import https from "https";

// .env 파일 로드
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Google Drive 싱커 폴더 경로
const SINNERS_DRIVE_PATH = path.join(
  process.cwd(),
  "public/assets/drive/sinners"
);

// Anthropic API 클라이언트
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

class GoogleDriveCrawler {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async initialize(reuseBrowser = false) {
    // 기존 브라우저 재사용 여부 확인
    if (reuseBrowser && this.browser && this.page) {
      console.log("♻️  기존 브라우저 재사용");
      return;
    }

    console.log("🚀 AI 기반 나무위키 크롤러 시작 중...");
    this.browser = await puppeteer.launch({
      headless: false,
      slowMo: 100,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-web-security",
        "--disable-blink-features=AutomationControlled",
        "--exclude-switches=enable-automation",
        "--enable-clipboard-read-write",
        "--enable-experimental-web-platform-features",
      ],
    });

    this.page = await this.browser.newPage();
    const context = this.browser.defaultBrowserContext();
    await context.overridePermissions("https://namu.wiki", [
      "clipboard-read",
      "clipboard-write",
    ]);

    await this.page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "webdriver", {
        get: () => undefined,
      });
    });

    await this.page.setUserAgent(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );
    await this.page.setViewport({ width: 1366, height: 768 });
  }

  // 나무위키 텍스트에서 Sinner 추출
  extractSinnerFromText(text) {
    // "수감자=이스마엘" 패턴 찾기
    const match = text.match(/수감자\s*=\s*([^\s,\]]+)/);
    if (!match) return null;

    const koreanSinner = match[1].trim();

    // 한국어 -> 영어 매핑
    const sinnerMap = {
      "돈키호테": "Don Quixote",
      "파우스트": "Faust",
      "뫼르소": "Meursault",
      "로쟈": "Ryoshu",
      "홍루": "Hong Lu",
      "히스클리프": "Heathcliff",
      "이스마엘": "Ishmael",
      "로디온": "Rodion",
      "싱클레어": "Sinclair",
      "오티스": "Outis",
      "그레고르": "Gregor",
      "이상": "Yi Sang"
    };

    return sinnerMap[koreanSinner] || null;
  }

  // Google Drive에서 특정 Sinner의 Identity 목록 가져오기
  async getSinnerIdentities(sinnerName) {
    const DRIVE_URL = "https://drive.google.com/drive/folders/1cPu9VqNXsrnYO22vLHqrOMudcpaFSDOo";

    try {
      console.log(`\n🌐 Google Drive에서 ${sinnerName} 폴더 확인 중...`);
      await this.safeNavigate(DRIVE_URL, 5000, true);

      // 페이지 로드 대기
      await new Promise(r => setTimeout(r, 2000));

      // 그리드 뷰로 전환 (리스트 뷰일 경우)
      const switchedToGrid = await this.page.evaluate(() => {
        const gridButton = Array.from(document.querySelectorAll('[role="radio"]')).find(
          el => el.getAttribute('aria-label')?.includes('그리드')
        );
        if (gridButton && gridButton.getAttribute('aria-checked') !== 'true') {
          gridButton.click();
          return true;
        }
        return false;
      });

      if (switchedToGrid) {
        console.log('📊 그리드 뷰로 전환');
        await new Promise(r => setTimeout(r, 2000));
      }

      // gridcell이 로드될 때까지 대기
      await this.page.waitForSelector('[role="gridcell"]', { timeout: 10000 });
      await new Promise(r => setTimeout(r, 1000));

      // 디버깅: gridcell 개수 확인
      const debugInfo = await this.page.evaluate((folderName) => {
        const gridcells = document.querySelectorAll('[role="gridcell"]');
        const found = [];

        for (const cell of gridcells) {
          const ariaLabel = cell.getAttribute('aria-label') || '';
          if (ariaLabel.includes('공유 폴더')) {
            found.push(ariaLabel.substring(0, 50));
          }
        }

        return {
          total: gridcells.length,
          found: found,
          searching: folderName
        };
      }, sinnerName);

      console.log(`🔍 디버그: gridcell ${debugInfo.total}개, 공유 폴더 ${debugInfo.found.length}개`);
      console.log(`🔍 찾은 폴더:`, debugInfo.found.slice(0, 5));

      // Sinner 폴더를 gridcell에서 찾아서 더블클릭 (Puppeteer click 사용)
      const targetCell = await this.page.evaluateHandle((folderName) => {
        const gridcells = document.querySelectorAll('[role="gridcell"]');

        for (const cell of gridcells) {
          const ariaLabel = cell.getAttribute('aria-label') || '';

          // aria-label에서 "Ishmael 공유 폴더" 패턴 확인
          if (ariaLabel.includes(folderName) && ariaLabel.includes('공유 폴더')) {
            return cell;
          }
        }
        return null;
      }, sinnerName);

      const cellElement = targetCell.asElement();
      if (!cellElement) {
        throw new Error(`${sinnerName} 폴더를 찾을 수 없습니다`);
      }

      // Puppeteer의 click 메서드로 더블클릭
      await cellElement.click({ clickCount: 2 });
      console.log(`📂 ${sinnerName} 폴더 열기 시도`);

      // 폴더 내부 로딩 대기
      await new Promise(r => setTimeout(r, 4000));

      // Identity 폴더 목록 추출 (gridcell의 aria-label 사용)
      const identityFolders = await this.page.evaluate(() => {
        const folders = [];
        const gridcells = document.querySelectorAll('[role="gridcell"]');

        gridcells.forEach(cell => {
          const ariaLabel = cell.getAttribute('aria-label') || '';

          // aria-label에서 "폴더명 공유 폴더 추가 정보" 패턴 확인
          if (ariaLabel.includes('공유 폴더')) {
            // "Edgar Family Butler 공유 폴더 추가 정보" -> "Edgar Family Butler"
            const match = ariaLabel.match(/^(.+?)\s+공유 폴더/);
            if (match) {
              const folderName = match[1].trim();
              if (folderName.length > 0 && folderName.length < 100) {
                folders.push(folderName);
              }
            }
          }
        });

        return [...new Set(folders)];
      });

      console.log(`✅ ${sinnerName}: ${identityFolders.length}개 Identity 발견`);
      return identityFolders;
    } catch (error) {
      console.error(`❌ ${sinnerName} 폴더 읽기 실패:`, error.message);
      throw error;
    }
  }

  // AI를 사용하여 Identity만 매칭 (Sinner는 이미 알고 있음)
  async matchIdentityOnly(koreanName, sinnerName, identityList) {
    try {
      console.log(`\n🤖 AI가 "${koreanName}"을 ${sinnerName}의 Identity와 매칭 중...`);

      const prompt = `당신은 Limbus Company 게임의 캐릭터 인격(Identity) 이름을 매칭하는 전문가입니다.

주어진 한국어 인격 이름을 아래의 영어 Identity 폴더 목록과 매칭해주세요.

Sinner: ${sinnerName}
한국어 인격 이름: "${koreanName}"

사용 가능한 Identity 목록:
${JSON.stringify(identityList, null, 2)}

다음 형식으로 JSON만 반환해주세요:
{
  "identity": "매칭된 Identity 폴더명 (예: Blade Lineage Salsu)",
  "confidence": 0.95,
  "reasoning": "매칭 근거 설명"
}

만약 매칭할 수 없다면:
{
  "identity": null,
  "confidence": 0,
  "reasoning": "매칭 실패 이유"
}`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      });

      const responseText = message.content[0].text;
      console.log("🤖 AI 응답:", responseText);

      const jsonMatch =
        responseText.match(/```json\n([\s\S]*?)\n```/) ||
        responseText.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? jsonMatch[1] || jsonMatch[0] : responseText;

      const result = JSON.parse(jsonText.trim());
      return result;
    } catch (error) {
      console.error("❌ AI 매칭 실패:", error.message);
      return {
        identity: null,
        confidence: 0,
        reasoning: `AI 오류: ${error.message}`,
      };
    }
  }

  // AI를 사용하여 한국어 인격명을 영어 폴더명과 매칭 (Sinner도 추측)
  async matchIdentityWithAI(koreanName, availableIdentities) {
    try {
      console.log(`\n🤖 AI가 "${koreanName}"에서 Sinner와 Identity 추측 중...`);

      const prompt = `당신은 Limbus Company 게임의 캐릭터 인격(Identity) 이름을 매칭하는 전문가입니다.

주어진 한국어 인격 이름에서:
1. 어떤 Sinner(수감자)의 인격인지 추측
2. 해당 Sinner의 어떤 Identity인지 매칭

한국어 인격 이름: "${koreanName}"

사용 가능한 Sinner 및 Identity 목록:
${JSON.stringify(availableIdentities, null, 2)}

다음 형식으로 JSON만 반환해주세요:
{
  "sinner": "추측된 Sinner 이름 (예: Don Quixote)",
  "identity": "매칭된 Identity 폴더명 (예: Blade Lineage Salsu)",
  "confidence": 0.95,
  "reasoning": "Sinner 추측 근거 + Identity 매칭 근거"
}

만약 매칭할 수 없다면:
{
  "sinner": null,
  "identity": null,
  "confidence": 0,
  "reasoning": "매칭 실패 이유"
}

참고:
- 수감자 이름 매칭: 돈키호테=Don Quixote, 파우스트=Faust, 뫼르소=Meursault,
  로쟈=Ryoshu, 홍루=Hong Lu, 히스클리프=Heathcliff, 이스마엘=Ishmael,
  로디온=Rodion, 싱클레어=Sinclair, 오티스=Outis, 그레고르=Gregor, 이상=Yi Sang
- 한국어 인격 이름에 수감자 이름이 직접 언급되지 않아도 회사/조직명, 컨셉으로 추측 가능
- LCB는 "LCB Sinner"와 매칭
- E.G.O는 "E.G.O"가 포함된 폴더와 매칭
- 회사명, 조직명을 먼저 확인 (예: N Corp, W Corp, Liu Assoc 등)`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

      const responseText = message.content[0].text;
      console.log("🤖 AI 응답:", responseText);

      // JSON 추출 (코드 블록이나 마크다운 제거)
      const jsonMatch =
        responseText.match(/```json\n([\s\S]*?)\n```/) ||
        responseText.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? jsonMatch[1] || jsonMatch[0] : responseText;

      const result = JSON.parse(jsonText.trim());
      return result;
    } catch (error) {
      console.error("❌ AI 매칭 실패:", error.message);
      return {
        sinner: null,
        identity: null,
        confidence: 0,
        reasoning: `AI 오류: ${error.message}`,
      };
    }
  }

  // Identity만 확인 (Sinner는 이미 확정됨)
  async confirmMatchIdentityOnly(koreanName, sinnerName, matchResult, identityList) {
    return new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      console.log("\n" + "=".repeat(60));
      console.log(`📋 크롤링할 인격: ${koreanName}`);
      console.log(`✅ Sinner: ${sinnerName} (크롤링 결과에서 확정)`);
      console.log("=".repeat(60));

      if (matchResult.identity) {
        console.log(`\n🤖 AI 매칭 결과:`);
        console.log(`   Identity: ${matchResult.identity}`);
        console.log(`   신뢰도: ${(matchResult.confidence * 100).toFixed(1)}%`);
        console.log(`   근거: ${matchResult.reasoning}`);
        console.log("");

        rl.question(
          "이 매칭이 맞습니까? (y/n): ",
          async (answer) => {
            if (answer.toLowerCase() === "y" || answer.toLowerCase() === "yes") {
              rl.close();
              resolve({
                sinner: sinnerName,
                identity: matchResult.identity,
                confidence: matchResult.confidence,
                reasoning: matchResult.reasoning,
              });
            } else {
              rl.close();
              const manualResult = await this.manualSelectIdentityOnly(koreanName, sinnerName, identityList);
              resolve(manualResult);
            }
          }
        );
      } else {
        console.log(`\n❌ AI가 매칭을 찾지 못했습니다.`);
        console.log(`   이유: ${matchResult.reasoning}`);
        console.log("");

        rl.question("수동으로 선택하시겠습니까? (y/n): ", async (answer) => {
          if (answer.toLowerCase() === "y" || answer.toLowerCase() === "yes") {
            rl.close();
            const manualResult = await this.manualSelectIdentityOnly(koreanName, sinnerName, identityList);
            resolve(manualResult);
          } else {
            rl.close();
            resolve(null);
          }
        });
      }
    });
  }

  // Identity만 번호로 선택 (Sinner는 이미 확정)
  async manualSelectIdentityOnly(koreanName, sinnerName, identityList) {
    return new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      console.log("\n" + "=".repeat(60));
      console.log(`📂 ${sinnerName}의 Identity 선택`);
      console.log("=".repeat(60));

      console.log(`\n📋 ${sinnerName}의 Identity 목록 (${identityList.length}개):`);
      identityList.forEach((identity, i) => {
        console.log(`  ${i + 1}. ${identity}`);
      });

      rl.question("\nIdentity 번호를 선택하세요: ", (identityAnswer) => {
        const identityIndex = parseInt(identityAnswer) - 1;

        if (identityIndex < 0 || identityIndex >= identityList.length) {
          console.log("❌ 잘못된 선택입니다.");
          rl.close();
          resolve(null);
          return;
        }

        const selectedIdentity = identityList[identityIndex];
        console.log(`\n✅ 선택된 Identity: ${selectedIdentity}`);

        rl.close();
        resolve({
          sinner: sinnerName,
          identity: selectedIdentity,
          confidence: 1.0,
          reasoning: "사용자가 번호로 직접 선택",
        });
      });
    });
  }

  // 사용자에게 매칭 확인 요청
  async confirmMatch(koreanName, matchResult, availableIdentities) {
    return new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      console.log("\n" + "=".repeat(60));
      console.log(`📋 크롤링할 인격: ${koreanName}`);
      console.log("=".repeat(60));

      if (matchResult.sinner && matchResult.identity) {
        console.log(`✅ AI 추측 결과:`);
        console.log(`   Sinner: ${matchResult.sinner}`);
        console.log(`   Identity: ${matchResult.identity}`);
        console.log(`   신뢰도: ${(matchResult.confidence * 100).toFixed(1)}%`);
        console.log(`   근거: ${matchResult.reasoning}`);
        console.log("");

        rl.question(
          "이 매칭이 맞습니까? (y/n): ",
          async (answer) => {
            if (answer.toLowerCase() === "y" || answer.toLowerCase() === "yes") {
              rl.close();
              resolve(matchResult);
            } else {
              rl.close();
              const manualResult = await this.manualSelectFromList(koreanName, availableIdentities);
              resolve(manualResult);
            }
          }
        );
      } else {
        console.log(`❌ AI가 매칭을 찾지 못했습니다.`);
        console.log(`   이유: ${matchResult.reasoning}`);
        console.log("");

        rl.question("수동으로 선택하시겠습니까? (y/n): ", async (answer) => {
          if (answer.toLowerCase() === "y" || answer.toLowerCase() === "yes") {
            rl.close();
            const manualResult = await this.manualSelectFromList(koreanName, availableIdentities);
            resolve(manualResult);
          } else {
            rl.close();
            resolve(null);
          }
        });
      }
    });
  }

  // 번호로 선택 인터페이스 - 이미 가져온 목록에서 선택
  async manualSelectFromList(koreanName, availableIdentities) {
    return new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      console.log("\n" + "=".repeat(60));
      console.log("📂 번호로 선택");
      console.log("=".repeat(60));

      if (!availableIdentities || Object.keys(availableIdentities).length === 0) {
        console.log("❌ 사용 가능한 Identity 목록이 없습니다.");
        rl.close();
        resolve(null);
        return;
      }

      const sinners = Object.keys(availableIdentities);
      console.log(`\n📋 사용 가능한 Sinner (${sinners.length}개):`);
      sinners.forEach((sinner, i) => {
        console.log(`  ${i + 1}. ${sinner} (${availableIdentities[sinner].length}개 Identity)`);
      });

      rl.question("\nSinner 번호를 선택하세요: ", (sinnerAnswer) => {
        const sinnerIndex = parseInt(sinnerAnswer) - 1;

        if (sinnerIndex < 0 || sinnerIndex >= sinners.length) {
          console.log("❌ 잘못된 선택입니다.");
          rl.close();
          resolve(null);
          return;
        }

        const selectedSinner = sinners[sinnerIndex];
        const identities = availableIdentities[selectedSinner];

        console.log(`\n✅ 선택된 Sinner: ${selectedSinner}`);
        console.log(`\n📋 ${selectedSinner}의 Identity 목록 (${identities.length}개):`);
        identities.forEach((identity, i) => {
          console.log(`  ${i + 1}. ${identity}`);
        });

        rl.question("\nIdentity 번호를 선택하세요: ", (identityAnswer) => {
          const identityIndex = parseInt(identityAnswer) - 1;

          if (identityIndex < 0 || identityIndex >= identities.length) {
            console.log("❌ 잘못된 선택입니다.");
            rl.close();
            resolve(null);
            return;
          }

          const selectedIdentity = identities[identityIndex];
          console.log(`\n✅ 선택된 Identity: ${selectedIdentity}`);

          rl.close();
          resolve({
            sinner: selectedSinner,
            identity: selectedIdentity,
            confidence: 1.0,
            reasoning: "사용자가 번호로 직접 선택",
          });
        });
      });
    });
  }

  // 수동 선택 인터페이스 - Google Drive에서 직접 탐색 (사용 안함)
  async manualSelect(koreanName) {
    const DRIVE_URL = "https://drive.google.com/drive/folders/1cPu9VqNXsrnYO22vLHqrOMudcpaFSDOo";

    console.log("\n" + "=".repeat(60));
    console.log("📂 Google Drive에서 직접 선택");
    console.log("=".repeat(60));
    console.log("\n🌐 Google Drive 열기 중...");
    console.log(`📁 URL: ${DRIVE_URL}`);

    try {
      await this.safeNavigate(DRIVE_URL, 5000);

      // Sinner 폴더 목록 추출
      await new Promise(r => setTimeout(r, 3000));

      const sinnerFolders = await this.page.evaluate(() => {
        const folders = [];
        // Google Drive의 폴더 요소 선택
        const items = document.querySelectorAll('[data-id]');

        items.forEach(item => {
          const nameEl = item.querySelector('[role="button"]');
          if (nameEl && nameEl.textContent) {
            const text = nameEl.textContent.trim();
            if (text && !text.includes('수정한 날짜') && !text.includes('공유 대상')) {
              folders.push(text);
            }
          }
        });

        return [...new Set(folders)].filter(f => f.length > 0 && f.length < 50);
      });

      if (sinnerFolders.length === 0) {
        console.log("❌ Google Drive에서 폴더를 찾을 수 없습니다.");
        console.log("💡 브라우저에서 폴더를 확인하고 직접 입력하세요.");

        return new Promise((resolve) => {
          const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
          });

          rl.question("\nSinner 이름을 입력하세요: ", (sinnerName) => {
            rl.question("\nIdentity 이름을 입력하세요: ", (identityName) => {
              rl.close();
              resolve({
                sinner: sinnerName.trim(),
                identity: identityName.trim(),
                confidence: 1.0,
                reasoning: "사용자 직접 입력",
              });
            });
          });
        });
      }

      console.log(`\n📋 Google Drive에서 발견된 Sinner 폴더 (${sinnerFolders.length}개):`);
      sinnerFolders.forEach((folder, i) => {
        console.log(`  ${i + 1}. ${folder}`);
      });

      return new Promise(async (resolve) => {
        const rl = readline.createInterface({
          input: process.stdin,
          output: process.stdout,
        });

        rl.question("\nSinner 번호를 선택하세요: ", async (sinnerAnswer) => {
          const sinnerIndex = parseInt(sinnerAnswer) - 1;

          if (sinnerIndex < 0 || sinnerIndex >= sinnerFolders.length) {
            console.log("❌ 잘못된 선택입니다.");
            rl.close();
            resolve(null);
            return;
          }

          const selectedSinner = sinnerFolders[sinnerIndex];
          console.log(`\n✅ 선택된 Sinner: ${selectedSinner}`);

          // 선택한 Sinner 폴더로 이동
          console.log(`\n📂 ${selectedSinner} 폴더 열기 중...`);

          try {
            // 폴더 클릭
            await this.page.evaluate((folderName) => {
              const items = document.querySelectorAll('[data-id]');
              for (const item of items) {
                const nameEl = item.querySelector('[role="button"]');
                if (nameEl && nameEl.textContent.trim() === folderName) {
                  nameEl.click();
                  return true;
                }
              }
              return false;
            }, selectedSinner);

            // 더블클릭으로 폴더 열기
            await new Promise(r => setTimeout(r, 500));
            await this.page.evaluate((folderName) => {
              const items = document.querySelectorAll('[data-id]');
              for (const item of items) {
                const nameEl = item.querySelector('[role="button"]');
                if (nameEl && nameEl.textContent.trim() === folderName) {
                  nameEl.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
                  return true;
                }
              }
              return false;
            }, selectedSinner);

            await new Promise(r => setTimeout(r, 3000));

            // Identity 폴더 목록 추출
            const identityFolders = await this.page.evaluate(() => {
              const folders = [];
              const items = document.querySelectorAll('[data-id]');

              items.forEach(item => {
                const nameEl = item.querySelector('[role="button"]');
                if (nameEl && nameEl.textContent) {
                  const text = nameEl.textContent.trim();
                  if (text && !text.includes('수정한 날짜') && !text.includes('공유 대상')) {
                    folders.push(text);
                  }
                }
              });

              return [...new Set(folders)].filter(f => f.length > 0 && f.length < 100);
            });

            console.log(`\n📋 ${selectedSinner}의 Identity 목록 (${identityFolders.length}개):`);
            identityFolders.forEach((folder, i) => {
              console.log(`  ${i + 1}. ${folder}`);
            });

            rl.question("\nIdentity 번호를 선택하세요: ", (identityAnswer) => {
              const identityIndex = parseInt(identityAnswer) - 1;

              if (identityIndex < 0 || identityIndex >= identityFolders.length) {
                console.log("❌ 잘못된 선택입니다.");
                rl.close();
                resolve(null);
                return;
              }

              const selectedIdentity = identityFolders[identityIndex];
              console.log(`\n✅ 선택된 Identity: ${selectedIdentity}`);

              rl.close();
              resolve({
                sinner: selectedSinner,
                identity: selectedIdentity,
                confidence: 1.0,
                reasoning: "Google Drive에서 직접 선택",
              });
            });
          } catch (error) {
            console.error("❌ 폴더 탐색 중 오류:", error.message);
            rl.close();
            resolve(null);
          }
        });
      });
    } catch (error) {
      console.error("❌ Google Drive 접근 실패:", error.message);
      return null;
    }
  }

  // Google Drive에서 해당 Identity 이미지 다운로드
  async copyIdentityImages(sinner, identity, targetDir) {
    try {
      console.log(`\n📥 Google Drive에서 ${sinner}/${identity} 이미지 다운로드 중...`);

      // 타겟 디렉토리 생성
      const targetPath = path.join(targetDir, sinner, identity);
      fs.mkdirSync(targetPath, { recursive: true });

      // Identity 폴더 열기
      const targetCell = await this.page.evaluateHandle((identityName) => {
        const gridcells = document.querySelectorAll('[role="gridcell"]');
        for (const cell of gridcells) {
          const ariaLabel = cell.getAttribute('aria-label') || '';
          if (ariaLabel.includes(identityName) && ariaLabel.includes('공유 폴더')) {
            return cell;
          }
        }
        return null;
      }, identity);

      const cellElement = targetCell.asElement();
      if (!cellElement) {
        console.log(`⚠️  ${identity} 폴더를 찾을 수 없습니다. 건너뜁니다.`);
        return false;
      }

      await cellElement.click({ clickCount: 2 });
      console.log(`📂 ${identity} 폴더 열기 완료`);
      await new Promise(r => setTimeout(r, 3000));

      // 폴더 내 파일 목록과 파일 ID 가져오기
      const files = await this.page.evaluate(() => {
        const gridcells = document.querySelectorAll('[role="gridcell"]');
        const fileList = [];

        gridcells.forEach(cell => {
          const ariaLabel = cell.getAttribute('aria-label') || '';

          // 이미지 파일만 (png, jpg, jpeg, webp 등)
          if (/\.(png|jpg|jpeg|webp|gif)(\s|$)/i.test(ariaLabel)) {
            const match = ariaLabel.match(/^(.+?)\.(png|jpg|jpeg|webp|gif)/i);
            if (match) {
              const fileName = match[1] + '.' + match[2];

              // 다양한 방법으로 파일 ID 추출 시도
              let fileId = null;

              // 1. data-id 속성
              fileId = cell.getAttribute('data-id');

              // 2. href에서 /file/d/ 패턴
              if (!fileId) {
                const link = cell.querySelector('a[href*="/file/d/"]');
                if (link) {
                  const href = link.getAttribute('href');
                  const idMatch = href.match(/\/file\/d\/([^/?]+)/);
                  if (idMatch) {
                    fileId = idMatch[1];
                  }
                }
              }

              // 3. href에서 /open?id= 패턴
              if (!fileId) {
                const link = cell.querySelector('a[href*="open?id="]');
                if (link) {
                  const href = link.getAttribute('href');
                  const idMatch = href.match(/[?&]id=([^&]+)/);
                  if (idMatch) {
                    fileId = idMatch[1];
                  }
                }
              }

              // 4. 모든 링크 확인
              if (!fileId) {
                const allLinks = cell.querySelectorAll('a[href]');
                for (const link of allLinks) {
                  const href = link.getAttribute('href');
                  if (href.includes('drive.google.com')) {
                    const idMatch = href.match(/[/?&]id=([^&/#]+)/);
                    if (idMatch) {
                      fileId = idMatch[1];
                      break;
                    }
                  }
                }
              }

              fileList.push({
                name: fileName,
                id: fileId,
                ariaLabel: ariaLabel
              });
            }
          }
        });

        return fileList;
      });

      console.log(`📄 ${files.length}개 이미지 파일 발견`);

      if (files.length === 0) {
        console.log(`⚠️  이미지 파일이 없습니다.`);
        return false;
      }

      // 각 파일 다운로드
      let downloadedCount = 0;
      for (const file of files) {
        try {
          if (!file.id) {
            console.log(`  ⚠️  ${file.name}: 파일 ID를 찾을 수 없습니다. 건너뜁니다.`);
            continue;
          }

          const filePath = path.join(targetPath, file.name);

          // 여러 다운로드 URL 형식 시도
          const downloadUrls = [
            `https://drive.google.com/uc?export=download&id=${file.id}`,
            `https://drive.google.com/u/0/uc?id=${file.id}&export=download`,
            `https://drive.usercontent.google.com/download?id=${file.id}&export=download`
          ];

          let downloaded = false;
          let lastError = null;

          for (const url of downloadUrls) {
            try {
              await this.downloadFile(url, filePath);

              // 파일 크기 확인
              const stats = fs.statSync(filePath);
              if (stats.size > 0) {
                console.log(`  ✓ ${file.name} (${(stats.size / 1024).toFixed(1)} KB)`);
                downloaded = true;
                downloadedCount++;
                break;
              } else {
                // 빈 파일이면 삭제하고 다음 URL 시도
                fs.unlinkSync(filePath);
              }
            } catch (error) {
              lastError = error;
              // 파일이 생성되었다면 삭제
              if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              }
            }
          }

          if (!downloaded) {
            console.log(`  ✗ ${file.name}: ${lastError?.message || '다운로드 실패'}`);
          }

        } catch (error) {
          console.log(`  ✗ ${file.name}: ${error.message}`);
        }
      }

      console.log(`\n✅ ${downloadedCount}/${files.length}개 파일 다운로드 완료`);
      console.log(`   저장 위치: ${targetPath}`);

      return downloadedCount > 0;
    } catch (error) {
      console.error("❌ 이미지 다운로드 실패:", error.message);
      return false;
    }
  }

  // 파일 다운로드 헬퍼 함수
  async downloadFile(url, filePath) {
    return new Promise((resolve, reject) => {
      const file = fs.createWriteStream(filePath);
      let receivedBytes = 0;

      const handleResponse = (response) => {
        // 리다이렉트 처리
        if (response.statusCode === 302 || response.statusCode === 301) {
          file.close();
          fs.unlinkSync(filePath);
          const redirectUrl = response.headers.location;
          this.downloadFile(redirectUrl, filePath).then(resolve).catch(reject);
          return;
        }

        if (response.statusCode !== 200) {
          file.close();
          fs.unlinkSync(filePath);
          reject(new Error(`HTTP ${response.statusCode}`));
          return;
        }

        response.on('data', (chunk) => {
          receivedBytes += chunk.length;
        });

        response.pipe(file);

        file.on('finish', () => {
          file.close((err) => {
            if (err) {
              fs.unlinkSync(filePath);
              reject(err);
            } else if (receivedBytes === 0) {
              fs.unlinkSync(filePath);
              reject(new Error('다운로드된 파일이 비어있습니다'));
            } else {
              resolve();
            }
          });
        });

        file.on('error', (err) => {
          file.close();
          fs.unlinkSync(filePath);
          reject(err);
        });
      };

      const request = https.get(url, handleResponse);

      request.on('error', (err) => {
        file.close();
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        reject(err);
      });
    });
  }

  // CAPTCHA 처리
  async handleCaptchaIfExists() {
    try {
      const captchaSelectors = [
        'iframe[src*="recaptcha"]',
        ".g-recaptcha",
        '[class*="captcha"]',
      ];

      let captchaFound = false;
      for (const selector of captchaSelectors) {
        const element = await this.page.$(selector);
        if (element) {
          captchaFound = true;
          break;
        }
      }

      if (captchaFound) {
        console.log("⏰ CAPTCHA를 수동으로 해결해주세요...");
        let attempts = 0;
        const maxAttempts = 60;

        while (attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          let stillExists = false;

          for (const selector of captchaSelectors) {
            const element = await this.page.$(selector);
            if (element) {
              const isVisible = await element.isIntersectingViewport();
              if (isVisible) {
                stillExists = true;
                break;
              }
            }
          }

          if (!stillExists) {
            console.log("✅ CAPTCHA 해결됨!");
            return true;
          }

          attempts++;
        }
      }

      return true;
    } catch (error) {
      console.log("CAPTCHA 확인 중 오류:", error.message);
      return true;
    }
  }

  async safeNavigate(url, waitTime = 3000, skipCaptcha = false) {
    try {
      console.log(`🌐 페이지 로딩: ${url}`);
      await this.page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      await new Promise((resolve) => setTimeout(resolve, waitTime));
      if (!skipCaptcha) {
        await this.handleCaptchaIfExists();
      }
      return true;
    } catch (error) {
      console.error(`페이지 로드 실패: ${error.message}`);
      return false;
    }
  }

  async waitForEditor() {
    try {
      await this.page.waitForFunction(
        () => {
          return (
            document.querySelector(".monaco-editor") ||
            document.querySelector('textarea[name="text"]')
          );
        },
        { timeout: 15000 }
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));
      return true;
    } catch (error) {
      return false;
    }
  }

  async extractViaClipboard() {
    try {
      await this.page.evaluate(() => {
        const focusTargets = [
          ".monaco-editor .inputarea",
          'textarea[name="text"]',
          ".monaco-editor",
        ];

        for (const selector of focusTargets) {
          const element = document.querySelector(selector);
          if (element) {
            element.focus();
            element.click();
            return;
          }
        }
      });

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const isMac = process.platform === "darwin";
      if (isMac) {
        await this.page.keyboard.down("Meta");
        await this.page.keyboard.press("a");
        await this.page.keyboard.up("Meta");
      } else {
        await this.page.keyboard.down("Control");
        await this.page.keyboard.press("a");
        await this.page.keyboard.up("Control");
      }

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (isMac) {
        await this.page.keyboard.down("Meta");
        await this.page.keyboard.press("KeyC");
        await this.page.keyboard.up("Meta");
      } else {
        await this.page.keyboard.down("Control");
        await this.page.keyboard.press("KeyC");
        await this.page.keyboard.up("Control");
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const clipboardText = await this.page.evaluate(async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            return await navigator.clipboard.readText();
          }
          return "";
        } catch (error) {
          return "";
        }
      });

      return clipboardText;
    } catch (error) {
      console.error("클립보드 추출 실패:", error);
      return "";
    }
  }

  async findSectionEditLink(sectionAnchor) {
    return await this.page.evaluate((sectionAnchor) => {
      const anchor = document.querySelector(`a[id="s-${sectionAnchor}"]`);
      if (!anchor) return null;

      let node = anchor.parentElement;
      while (node && node !== document.body) {
        const editLink = Array.from(
          node.querySelectorAll('a[href*="/edit/"]')
        ).find(
          (a) =>
            (a.textContent.includes("편집") ||
              a.getAttribute("rel") === "nofollow") &&
            a.href.includes("section=")
        );
        if (editLink) return editLink.href;
        node = node.parentElement;
      }

      return null;
    }, sectionAnchor);
  }

  async extractFromUrl(url, sectionAnchor = null) {
    try {
      const loaded = await this.safeNavigate(url);
      if (!loaded) throw new Error("페이지 로드 실패");

      let targetEditUrl;
      if (sectionAnchor) {
        targetEditUrl = await this.findSectionEditLink(sectionAnchor);
        if (!targetEditUrl) {
          throw new Error(`섹션(${sectionAnchor}) 편집 링크를 찾을 수 없습니다`);
        }
      } else {
        const editLinks = await this.page.evaluate(() => {
          return Array.from(document.querySelectorAll('a[href*="/edit/"]'))
            .filter((link) => link.href)
            .map((link) => link.href);
        });
        if (editLinks.length === 0) throw new Error("편집 링크를 찾을 수 없습니다");
        targetEditUrl = editLinks[0];
      }

      const editLoaded = await this.safeNavigate(targetEditUrl, 5000);
      if (!editLoaded) throw new Error("편집 페이지 로드 실패");

      await this.waitForEditor();
      const extractedText = await this.extractViaClipboard();

      if (!extractedText) throw new Error("텍스트 추출 실패");

      return extractedText;
    } catch (error) {
      console.error("❌ 추출 실패:", error.message);
      throw error;
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log("\n🔚 브라우저 종료");
    }
  }
}

// 메인 함수
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("❌ 사용법: npm run google-drive-crawler <나무위키 URL>");
    console.log(
      '예시: npm run google-drive-crawler "https://namu.wiki/w/...#s-2.3.7"'
    );
    console.log("");
    console.log("💡 기능:");
    console.log("  - AI가 자동으로 한국어 인격명을 영어 폴더명과 매칭");
    console.log("  - 매칭 확인 후 Google Drive에서 이미지 자동 복사");
    console.log("  - 수동 선택 옵션 제공");
    process.exit(1);
  }

  // ANTHROPIC_API_KEY 확인
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("❌ ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.");
    console.log("💡 .env 파일에 ANTHROPIC_API_KEY를 추가해주세요.");
    process.exit(1);
  }

  let url = args[0];
  let sectionAnchor = null;

  const hashMatch = url.match(/#s-([\d.]+)/);
  if (hashMatch) {
    sectionAnchor = hashMatch[1];
    url = url.replace(/#s-[\d.]+/, "");
  }

  const crawler = new GoogleDriveCrawler();

  try {
    await crawler.initialize();

    // 나무위키에서 텍스트 추출
    console.log(`\n🎯 나무위키 크롤링 시작: ${url}`);
    const extractedText = await crawler.extractFromUrl(url, sectionAnchor);

    // 인격 이름 추출
    const match = extractedText.match(/====#\s*([^#\n]+)\s*#====/);
    const koreanName = match ? match[1].trim() : "알 수 없음";

    console.log(`\n📋 추출된 인격 이름: ${koreanName}`);

    // Sinner 추출
    const sinnerName = crawler.extractSinnerFromText(extractedText);

    if (!sinnerName) {
      console.log("❌ 크롤링 결과에서 Sinner를 찾을 수 없습니다.");
      process.exit(1);
    }

    console.log(`✅ 추출된 Sinner: ${sinnerName}`);

    // 해당 Sinner의 Identity 목록 가져오기
    const identityList = await crawler.getSinnerIdentities(sinnerName);

    // AI 매칭 (Identity만)
    const matchResult = await crawler.matchIdentityOnly(
      koreanName,
      sinnerName,
      identityList
    );

    // 사용자 확인
    const confirmedMatch = await crawler.confirmMatchIdentityOnly(
      koreanName,
      sinnerName,
      matchResult,
      identityList
    );

    if (confirmedMatch) {
      console.log("\n✅ 매칭 확인됨!");
      console.log(`   Sinner: ${confirmedMatch.sinner}`);
      console.log(`   Identity: ${confirmedMatch.identity}`);

      // 크롤링 데이터 저장
      const outputDir = path.join(process.cwd(), "src/scripts/raw/");
      fs.mkdirSync(outputDir, { recursive: true });
      const filename = `${confirmedMatch.sinner}_${confirmedMatch.identity.replace(/\s+/g, "_")}.txt`;
      const filePath = path.join(outputDir, filename);
      fs.writeFileSync(filePath, extractedText, "utf8");
      console.log(`\n💾 크롤링 데이터 저장: ${filePath}`);

      // Google Drive에서 이미지 복사
      const imagesDir = path.join(process.cwd(), "public/assets/drive/sinners/");
      const copySuccess = await crawler.copyIdentityImages(
        confirmedMatch.sinner,
        confirmedMatch.identity,
        imagesDir
      );

      if (copySuccess) {
        console.log("\n🎉 완료!");
        console.log("✅ 크롤링 데이터 저장됨");
        console.log("✅ Google Drive 이미지 복사됨");
      }
    } else {
      console.log("\n❌ 매칭이 취소되었습니다.");
    }
  } catch (error) {
    console.error("❌ 오류:", error.message);
    process.exit(1);
  } finally {
    await crawler.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}

export default GoogleDriveCrawler;
