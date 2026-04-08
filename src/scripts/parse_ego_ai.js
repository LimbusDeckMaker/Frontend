import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { parseEgoWithAI } from "./ai_parser.js";

dotenv.config();

console.log("🎯 EGO 데이터 파서 v1.0");
console.log("API_KEY 설정됨:", process.env.ANTHROPIC_API_KEY ? "✅" : "❌");

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("❌ API 키가 설정되지 않았습니다.");
  console.error('방법 1: 환경변수 설정 - export ANTHROPIC_API_KEY="sk-ant-..."');
  console.error('방법 2: .env 파일에 ANTHROPIC_API_KEY="sk-ant-..." 추가');
  process.exit(1);
}

if (process.argv.length < 3) {
  console.log("❌ 사용법: npm run parse-ego-ai <추출 텍스트 파일 경로>");
  console.log("예시: npm run parse-ego-ai src/scripts/raw/ego_data.txt");
  console.log("📁 권장 경로:");
  console.log("  - 입력: src/scripts/raw/");
  console.log("  - 출력: src/scripts/converted/");
  process.exit(1);
}

const inputPath = process.argv[2];
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputDir = path.join(__dirname, "converted");
fs.mkdirSync(outputDir, { recursive: true });

const inputFileName = path.basename(inputPath, path.extname(inputPath));
const outputPath = path.join(outputDir, `${inputFileName}_converted.json`);

if (!fs.existsSync(inputPath)) {
  console.error("❌ 입력 파일이 존재하지 않습니다:", inputPath);
  process.exit(1);
}

/**
 * 텍스트 전처리 (EGO용)
 */
function preprocessText(rawText) {
  let processedText = rawText;

  // 이야기 섹션 제거
  const storyIdx = processedText.indexOf("이야기");
  if (storyIdx !== -1) {
    processedText = processedText.slice(0, storyIdx);
    console.log('📝 "이야기" 섹션 제거됨');
  }

  // 불필요한 섹션 제거
  const unnecessarySections = ["각주", "참고 문헌", "외부 링크", "분류"];
  unnecessarySections.forEach((section) => {
    const idx = processedText.indexOf(section);
    if (idx !== -1) {
      processedText = processedText.slice(0, idx);
      console.log(`📝 "${section}" 섹션 제거됨`);
    }
  });

  return processedText.trim();
}

/**
 * EGO 결과 검증
 */
function validateEgoData(jsonData) {
  const issues = [];
  const summary = {
    egoName: jsonData.name || "❌ 없음",
    character: jsonData.character || "❌ 없음",
    rank: jsonData.egorank || "❌ 없음",
    birthDate: jsonData.birth || "❌ 없음",
  };

  // 기본 필드 검증
  if (!jsonData.name) issues.push("name 누락");
  if (!jsonData.character) issues.push("character 누락");
  if (!jsonData.egorank) issues.push("egorank 누락");
  if (!jsonData.resistance || jsonData.resistance.length !== 7) {
    issues.push("resistance 배열이 7개가 아님");
  }
  if (!jsonData.keyword || !Array.isArray(jsonData.keyword)) {
    issues.push("keyword 배열 누락");
  }

  // name 형식 검증 (E.G.O명만 있어야 함)
  if (jsonData.name && jsonData.name.includes('[') && jsonData.name.includes(']')) {
    issues.push(`⚠️ name에 대괄호 포함됨: "${jsonData.name}" (E.G.O 고유명만 사용해야 함)`);
  }
  if (jsonData.name && jsonData.character && jsonData.name.includes(jsonData.character)) {
    issues.push(`⚠️ name에 캐릭터명 포함됨: "${jsonData.name}" (E.G.O 고유명만 사용해야 함)`);
  }

  // resistance 형식 검증 (값만 있어야 함, 속성명 제외)
  if (jsonData.resistance && Array.isArray(jsonData.resistance)) {
    const validValues = ["취약", "견딤", "보통", "내성"];
    jsonData.resistance.forEach((res, idx) => {
      if (!validValues.includes(res)) {
        issues.push(`⚠️ resistance[${idx}]가 잘못됨: "${res}" ("취약", "견딤", "보통", "내성" 중 하나여야 함)`);
      }
      // "분노내성" 같은 형식 체크
      if (res.length > 2) {
        issues.push(`⚠️ resistance[${idx}]에 속성명 포함됨: "${res}" (값만 사용해야 함)`);
      }
    });
  }

  // sync3 검증
  if (jsonData.sync3) {
    if (!jsonData.sync3.cost || jsonData.sync3.cost.length !== 7) {
      issues.push("sync3.cost 배열이 7개가 아님");
    }
    if (!jsonData.sync3.skill1) issues.push("sync3.skill1 누락 (각성)");
    if (!jsonData.sync3.skill2) issues.push("sync3.skill2 누락 (침식)");
    if (!jsonData.sync3.pass1) issues.push("sync3.pass1 누락 (패시브)");

    // EGO에 있으면 안 되는 필드 체크
    if (jsonData.sync3.def) issues.push("⚠️ sync3.def 포함됨 (EGO에는 수비 스킬 없음)");
    if (jsonData.sync3.skill3) issues.push("⚠️ sync3.skill3 포함됨 (EGO는 각성/침식만)");
    if (jsonData.sync3.life) issues.push("⚠️ sync3.life 포함됨 (EGO에는 스탯 없음)");
    if (jsonData.sync3.speed) issues.push("⚠️ sync3.speed 포함됨 (EGO에는 스탯 없음)");
    if (jsonData.sync3.defend) issues.push("⚠️ sync3.defend 포함됨 (EGO에는 스탯 없음)");
    if (jsonData.sync3.pass2) issues.push("⚠️ sync3.pass2 포함됨 (pass1만 사용)");

    // 각성/침식 스킬 구조 검증
    ["skill1", "skill2"].forEach((skillKey) => {
      const skill = jsonData.sync3[skillKey];
      if (skill && Object.keys(skill).length > 0) {
        // attack/mental 필수
        if (!skill.attack) issues.push(`sync3.${skillKey}: attack 누락 (level 대신 사용)`);
        if (typeof skill.mental !== "number") issues.push(`sync3.${skillKey}: mental 누락 또는 숫자 아님`);
        
        // 스킬명 검증
        if (skillKey === "skill1" && skill.name !== "각성") {
          issues.push(`sync3.skill1: name이 "각성"이어야 함 (현재: "${skill.name}")`);
        }
        if (skillKey === "skill2" && skill.name !== "침식") {
          issues.push(`sync3.skill2: name이 "침식"이어야 함 (현재: "${skill.name}")`);
        }
        
        // 기본 필드 검증
        if (typeof skill.coin !== "number") issues.push(`sync3.${skillKey}: coin이 숫자가 아님`);
        if (!skill.hit) issues.push(`sync3.${skillKey}: hit 객체 누락`);
        if (typeof skill.coinpower !== "number") {
          issues.push(`sync3.${skillKey}: coinpower가 숫자가 아님`);
        }
        if (typeof skill.weight !== "number") {
          issues.push(`sync3.${skillKey}: weight가 숫자가 아님`);
        }
        
        // level 필드 있으면 경고
        if (skill.level) {
          issues.push(`sync3.${skillKey}: level 필드 발견 (attack으로 변경 필요)`);
        }
      }
    });

    // pass1 형식 검증 (배열이 아닌 객체여야 함)
    if (jsonData.sync3.pass1) {
      if (Array.isArray(jsonData.sync3.pass1)) {
        issues.push("⚠️ sync3.pass1이 배열임 (객체여야 함)");
      } else if (typeof jsonData.sync3.pass1 === 'object') {
        if (!jsonData.sync3.pass1.name) issues.push("sync3.pass1.name 누락");
        if (!jsonData.sync3.pass1.passdescription) issues.push("sync3.pass1.passdescription 누락");
      }
    }
  } else {
    issues.push("sync3 누락");
  }

  // sync4 검증
  if (jsonData.sync4) {
    if (!jsonData.sync4.cost || jsonData.sync4.cost.length !== 7) {
      issues.push("sync4.cost 배열이 7개가 아님");
    }
    if (!jsonData.sync4.skill1) issues.push("sync4.skill1 누락 (각성)");
    if (!jsonData.sync4.skill2) issues.push("sync4.skill2 누락 (침식)");
    if (!jsonData.sync4.pass1) issues.push("sync4.pass1 누락 (패시브)");

    // EGO에 있으면 안 되는 필드 체크
    if (jsonData.sync4.def) issues.push("⚠️ sync4.def 포함됨 (EGO에는 수비 스킬 없음)");
    if (jsonData.sync4.skill3) issues.push("⚠️ sync4.skill3 포함됨 (EGO는 각성/침식만)");
    
    // pass1 형식 검증
    if (jsonData.sync4.pass1 && Array.isArray(jsonData.sync4.pass1)) {
      issues.push("⚠️ sync4.pass1이 배열임 (객체여야 함)");
    }
  } else {
    issues.push("sync4 누락");
  }

  return {
    summary,
    issues,
    isValid: issues.length === 0,
  };
}

/**
 * 파싱 결과 저장
 */
function saveResult(result, outputPath) {
  if (!result.success) {
    console.error("❌ 파싱 실패:", result.error);
    console.error("💡 원본 응답을 확인하세요:");
    console.error(result.rawResponse);
    process.exit(1);
  }

  // EGO에 있으면 안 되는 필드 자동 제거
  const data = result.data;
  
  // 인격 전용 필드 제거
  delete data.sync;
  delete data.rank;
  delete data.position;
  
  // sync3 정리
  if (data.sync3) {
    delete data.sync3.def;
    delete data.sync3.skill3;
    delete data.sync3.life;
    delete data.sync3.speed;
    delete data.sync3.defend;
    delete data.sync3.pass2;
    console.log("🧹 EGO에 불필요한 필드 제거됨 (sync3)");
  }
  
  // sync4 정리
  if (data.sync4) {
    delete data.sync4.def;
    delete data.sync4.skill3;
    delete data.sync4.life;
    delete data.sync4.speed;
    delete data.sync4.defend;
    delete data.sync4.pass2;
    console.log("🧹 EGO에 불필요한 필드 제거됨 (sync4)");
  }

  const validation = validateEgoData(data);

  console.log("\n📊 검증 결과:");
  console.log("─".repeat(50));
  console.log("EGO명:", validation.summary.egoName);
  console.log("캐릭터:", validation.summary.character);
  console.log("등급:", validation.summary.rank);
  console.log("출시일:", validation.summary.birthDate);

  if (validation.issues.length > 0) {
    console.log("\n⚠️  발견된 문제점:");
    validation.issues.forEach((issue) => console.log("  - " + issue));
  } else {
    console.log("\n✅ 모든 검증 통과!");
  }

  console.log("─".repeat(50));

  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), "utf-8");
  console.log(`\n💾 파일 저장됨: ${outputPath}`);

  if (!validation.isValid) {
    console.log("\n⚠️  수동 검토 필요!");
  }
}

/**
 * 메인 실행
 */
async function main() {
  try {
    console.log("\n📖 파일 읽는 중...");
    const rawText = fs.readFileSync(inputPath, "utf-8");
    console.log(`✅ 파일 읽기 완료 (${rawText.length}자)`);

    console.log("\n🔧 텍스트 전처리 중...");
    const processedText = preprocessText(rawText);
    console.log(`✅ 전처리 완료 (${processedText.length}자)`);

    console.log("\n🤖 AI 파싱 중...");
    const result = await parseEgoWithAI(processedText);

    saveResult(result, outputPath);
    console.log("\n✨ 완료!");
  } catch (error) {
    console.error("\n❌ 오류 발생:", error.message);
    process.exit(1);
  }
}

main();
