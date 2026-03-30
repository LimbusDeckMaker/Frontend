import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  throw new Error('❌ ANTHROPIC_API_KEY가 설정되지 않았습니다.');
}

/**
 * Claude AI를 호출하여 텍스트를 강화된 JSON 구조로 변환
 * @param {string} text - 변환할 텍스트
 * @returns {Promise<Object>} - 파싱된 JSON 객체
 */
export async function parseWithEnhancedAI(text) {
  const prompt = `아래 나무위키 텍스트를 분석하여 게임 캐릭터의 정보를 추출하고, 강화된 구조의 JSON으로 변환해줘. 

⚠️ 중요: JSON 문자열 내부의 모든 개행은 반드시 \\n으로 이스케이프할 것!

요구사항:
1. 반드시 코드블록(\`\`\`json ... \`\`\`) 안에 완전한 JSON만 반환
2. JSON 문자열 내부의 개행은 반드시 \\n으로 표기 (실제 개행 금지!)
3. 다음 구조를 따를 것:

스킬 구조 예시:
{
  "skilltype": "공격", // "공격" 또는 "수비"
  "skill": "s1", // "s1", "s2", "s3", "def"
  "coin": 2, // 코인 개수
  "name": "스킬명",
  "level": "56(+4)", // 레벨 표기
  "type": "타격", // 공격 타입
  "prop": "우울", // 죄악 속성 (한글로)
  "power": 3, // 기본 위력
  "coinpower": 4, // 코인 위력 (+ 없이 숫자만)
  "weight": 1, // 코인 가중치 (보통 1, 특별한 경우 다를 수 있음)
  "hit": {
    "start": "스킬 시전 시 효과\\n추가 효과", // ⚠️ 개행은 \\n으로!
    "h1": "첫 번째 코인\\n적중 시 효과",
    "h2": "두 번째 코인\\n적중 시 효과",
    "h3": "세 번째 코인\\n적중 시 효과",
    "h4": "네 번째 코인\\n적중 시 효과",
    "h5": "다섯 번째 코인\\n적중 시 효과",
    "end": "스킬 종료 시\\n효과"
  }
}

패시브 예시:
[
  {
    "name": "파흡자환 [破吸自桓]",
    "prop": "탐식",
    "poss": 5,
    "posstype": "보유",
    "passdescription": "자신의 공격 스킬로 대상 처치 시\\n대상의 파열만큼 호흡을 얻음" // ⚠️ 개행은 \\n으로!
  }
]

전체 JSON 구조:
{
  "birth": "YYYY/MM/DD",
  "name": "캐릭터 풀네임",
  "character": "캐릭터 이름",
  "sync": 4,
  "rank": 3,
  "resistance": ["타격내성", "참격취약", "찔림보통"],
  "get": "획득방법",
  "position": "소속",
  "season": "시즌번호",
  "sync3": {
    "life": "체력",
    "speed": "속도",
    "defend": "방어력",
    "skill1": { 위의 스킬 구조 },
    "skill2": { 위의 스킬 구조 },
    "skill3": { 위의 스킬 구조 },
    "def": { 위의 스킬 구조 (skilltype: "수비", skill: "def") },
    "EnhancementSkill1": [{ 강화 스킬1 배열 }], // 강화 스킬이 있는 경우만
    "EnhancementSkill2": [{ 강화 스킬2 배열 }], // 강화 스킬이 있는 경우만
    "EnhancementSkill3": [{ 강화 스킬3 배열 }], // 강화 스킬이 있는 경우만
    "EnhancementDef": [{ 강화 수비스킬 배열 }], // 강화 수비스킬이 있는 경우만
    "pass1": [패시브1 배열],
    "pass2": [패시브2 배열]
  },
  "sync4": { sync3와 동일 구조 },
  "keyword": ["키워드", "배열"]
}

중요 사항:
- 강화 스킬이 있으면 EnhancementSkill1, EnhancementSkill2, EnhancementSkill3, EnhancementDef 필드 추가
- 강화 스킬은 배열 형태로, 여러 개의 강화 버전이 있을 수 있음
- hit 객체의 h1~h5는 해당 코인이 없으면 빈 문자열("")로 설정
- weight는 일반적으로 1이지만, 특별한 가중치가 있으면 해당 값 사용
- prop은 죄악 속성을 한글로 (우울, 분노, 탐식, 나태, 질투, 오만, 색욕)
- 스킬 효과는 가능한 한 자세히 파싱해서 hit 객체에 분배
- 코인별 효과가 명확하게 구분되어 있으면 해당 h1, h2 등에 배치
- [사용시], [적중시], [회피시] 등의 조건도 정확히 파싱
- 만약 "4동기화 시 변경점" 섹션이 있으면, 반드시 해당 내용을 반영하여 sync4의 각 스킬/스탯/효과를 수정하거나 추가할 것.
- 예를 들어, "1스킬: '자신의 속도가 대상보다 3 이상 높으면, 코인 위력 +1' 추가"가 있으면, sync4.skill1.hit.start 등에 해당 효과를 반드시 추가.
- "추가", "변경", "삭제" 등 키워드를 보고 sync3와 sync4의 차이점을 반영해서 sync4를 완성할 것.
- "4동기화 시 변경점"의 각 항목은 반드시 sync4의 해당 스킬/스탯/효과에 적용되어야 하며, 단순 참고 정보로만 남기지 말 것.
- ⚠️ hit 객체의 각 필드는 조건([사용시], [적중시], [합 승리시], [크리티컬 적중시] 등)이 있으면 반드시 조건 텍스트를 포함해서 작성하고, 조건이 없는 효과는 생략해도 됨.
- ⚠️ 효과가 여러 개일 경우 온점(마침표)로 구분하지 말고 반드시 \\n으로 구분할 것 (실제 개행 금지!)

텍스트:
${text}
`;

  try {
    console.log('🤖 Claude AI 호출 중...');
    
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8000,
        messages: [{ role: 'user', content: prompt }]
      },
      {
        headers: {
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        timeout: 300000
      }
    );

    console.log('✅ AI 응답 받음');
    const text = response.data.content[0].text;
    
    console.log('📋 Claude 응답:');
    console.log('─'.repeat(50));
    console.log(text);
    console.log('─'.repeat(50));

    let jsonString = text;
    
    // JSON 코드블록 추출
    const match = text.match(/```json\s*([\s\S]+?)```/);
    if (match) {
      jsonString = match[1].trim();
      console.log('📦 JSON 코드블록 추출됨');
    } else {
      console.log('⚠️ JSON 코드블록이 없어서 전체 응답을 파싱 시도');
    }

    try {
      const parsedJson = JSON.parse(jsonString);
      console.log('✅ JSON 파싱 성공');
      return {
        success: true,
        data: parsedJson,
        rawResponse: text
      };
    } catch (parseError) {
      console.error('❌ JSON 파싱 실패:', parseError.message);
      return {
        success: false,
        error: parseError.message,
        rawResponse: text
      };
    }
    
  } catch (error) {
    console.error('❌ AI 호출 실패:', error.message);
    
    if (error.response) {
      console.error('상태 코드:', error.response.status);
      console.error('상태 메시지:', error.response.statusText);
      console.error('응답 데이터:', error.response.data);
      
      switch (error.response.status) {
        case 401:
          console.error('💡 해결방법: API 키가 잘못되었습니다.');
          break;
        case 403:
          console.error('💡 해결방법: API 권한이 없거나 할당량이 초과되었습니다.');
          break;
        case 429:
          console.error('💡 해결방법: 요청 한도 초과. 잠시 후 다시 시도하세요.');
          break;
        case 500:
          console.error('💡 해결방법: 서버 오류. 잠시 후 다시 시도하세요.');
          break;
      }
    }
    
    return {
      success: false,
      error: error.message,
      rawResponse: null
    };
  }
}

/**
 * Claude AI를 호출하여 EGO 텍스트를 JSON 구조로 변환
 * @param {string} text - 변환할 텍스트
 * @returns {Promise<Object>} - 파싱된 JSON 객체
 */
export async function parseEgoWithAI(text) {
  const prompt = `아래 나무위키 텍스트를 분석하여 림버스 컴퍼니 EGO 정보를 추출하고, JSON으로 변환해줘.

⚠️ 중요: 
1. JSON 문자열 내부의 모든 개행은 반드시 \\n으로 이스케이프할 것!
2. EGO는 skill1(각성), skill2(침식) 2개만! skill3, def 절대 금지!
3. name은 E.G.O 고유명만 (예: "삼천대세계"), 캐릭터명 제외!

요구사항:
1. 반드시 코드블록(\`\`\`json ... \`\`\`) 안에 완전한 JSON만 반환
2. JSON 문자열 내부의 개행은 반드시 \\n으로 표기
3. 아래 EGO 전용 구조를 정확히 따를 것:

EGO 스킬 구조:
{
  "attack": "63(+3)", // 공격력(변동값) - level이 아님!
  "mental": 30, // 정신력 필수!
  "skilltype": "공격", // "공격"만 사용
  "coin": 4, // 코인 개수
  "name": "각성", // skill1은 "각성", skill2는 "침식" (E.G.O명 제외!)
  "type": "관통", // 공격 타입
  "prop": "분노", // 죄악 속성 (한글)
  "power": 4, // 기본 위력
  "coinpower": 3, // 코인 위력 (+ 없이 숫자만)
  "weight": 7, // 코인 가중치
  "hit": {
    "start": "스킬 시전 시 효과\\n추가 효과", // ⚠️ 개행은 \\n으로!
    "h1": "첫 번째 코인\\n적중 시 효과",
    "h2": "두 번째 코인\\n적중 시 효과",
    "h3": "세 번째 코인\\n적중 시 효과",
    "h4": "네 번째 코인\\n적중 시 효과",
    "h5": "",
    "end": ""
  }
}

EGO 패시브 구조:
{
  "name": "패시브 이름",
  "passdescription": "패시브 설명\\n추가 설명" // ⚠️ 개행은 \\n으로!
}

⚠️ EGO 전용 JSON 구조 (정확히 이 구조를 따를 것!):
{
  "birth": "YYYY/MM/DD",
  "name": "삼천대세계", // ⚠️ E.G.O 고유명만! "[삼천대세계] 료슈" 같은 형식 절대 금지!
  "character": "료슈", // 캐릭터 이름
  "egorank": "WAW", // "ZAYIN" | "TETH" | "HE" | "WAW" | "ALEPH"
  "resistance": ["내성", "견딤", "취약", "보통", "보통", "내성", "취약"], // ⚠️ "분노내성" 같은 형식 금지! "내성"만!
  "get": "획득방법",
  "season": "7",
  "sync3": {
    "cost": [4, 4, 0, 0, 4, 0, 0], // 7개 배열 필수
    "skill1": { 
      "attack": "63(+3)", // ⚠️ level이 아님!
      "mental": 10, // 필수!
      "skilltype": "공격",
      "coin": 3,
      "name": "각성", // ⚠️ "삼천대세계" 금지! "각성"만!
      "type": "참격",
      "prop": "분노",
      "power": 6,
      "coinpower": 4,
      "weight": 7,
      "hit": { /* ... */ }
    },
    "skill2": { 
      "attack": "63(+3)",
      "mental": 30,
      "skilltype": "공격",
      "coin": 3,
      "name": "침식", // ⚠️ "삼천대세계 (침식)" 금지! "침식"만!
      "type": "참격",
      "prop": "분노",
      "power": 12,
      "coinpower": -3,
      "weight": 7,
      "hit": { /* ... */ }
    },
    "pass1": { 
      "name": "삼도[三途]",
      "passdescription": "패시브 설명"
    }
  },
  "sync4": {
    "cost": [4, 4, 0, 0, 4, 0, 0],
    "skill1": { /* 동일 구조 */ },
    "skill2": { /* 동일 구조 */ },
    "pass1": { /* 동일 구조 */ }
  },
  "keyword": ["키워드1", "키워드2"]
}

🚫 절대 포함하면 안 되는 필드들:
- sync, rank, position (인격 전용)
- life, speed, defend (스탯 없음)
- skill3 (EGO는 각성/침식만!)
- def (EGO는 수비 스킬 없음!)
- pass2 (pass1 하나만)
- EnhancementSkill (강화 스킬 없음)
- level (attack과 mental로 대체!)

⚠️ 핵심 규칙:
1. name: E.G.O 고유명만 (예: "삼천대세계") - 캐릭터명 제외!
2. resistance: "내성", "취약", "견딤", "보통"만! "분노내성" 같은 형식 절대 금지!
3. skill1.name: "각성" (E.G.O명 제외!)
4. skill2.name: "침식" (E.G.O명 제외!)
5. attack/mental 필수 (level 대신!)
6. pass1: 객체 형태 (배열 아님!)
7. skill3, def 절대 만들지 말 것!

중요 사항:
- egorank 필수 ("ZAYIN", "TETH", "HE", "WAW", "ALEPH" 중 하나)
- sync3, sync4 둘 다 필수
- keyword 배열 필수
- resistance는 7개 배열: [타격, 참격, 찔림, 분노, 탐식, 색욕, 오만]
- 각 요소는 "취약", "견딤", "보통", "내성" 중 하나만! (속성명 제외!)
- cost는 7개 배열: [분노, 색욕, 나태, 탐식, 우울, 오만, 질투]
- prop은 한글 (우울, 분노, 탐식, 나태, 질투, 오만, 색욕)
- hit 객체의 h1~h5는 코인 없으면 빈 문자열("")
- ⚠️ 효과 여러 개 시 \\n으로 구분 (실제 개행 금지!)
- [사용시], [적중시] 등 조건 포함
- "4동기화 시 변경점" 있으면 sync4에 반영

텍스트:
${text}
`;

  try {
    console.log('🤖 Claude AI 호출 중 (EGO)...');
    
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8000,
        messages: [{ role: 'user', content: prompt }]
      },
      {
        headers: {
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        timeout: 300000
      }
    );

    console.log('✅ AI 응답 받음');
    const text = response.data.content[0].text;
    
    console.log('📋 Claude 응답:');
    console.log('─'.repeat(50));
    console.log(text);
    console.log('─'.repeat(50));

    let jsonString = text;
    
    const match = text.match(/```json\s*([\s\S]+?)```/);
    if (match) {
      jsonString = match[1].trim();
      console.log('📦 JSON 코드블록 추출됨');
    } else {
      console.log('⚠️ JSON 코드블록이 없어서 전체 응답을 파싱 시도');
    }

    try {
      const parsedJson = JSON.parse(jsonString);
      console.log('✅ JSON 파싱 성공');
      return {
        success: true,
        data: parsedJson,
        rawResponse: text
      };
    } catch (parseError) {
      console.error('❌ JSON 파싱 실패:', parseError.message);
      return {
        success: false,
        error: parseError.message,
        rawResponse: text
      };
    }
    
  } catch (error) {
    console.error('❌ AI 호출 실패:', error.message);
    
    if (error.response) {
      console.error('상태 코드:', error.response.status);
      console.error('상태 메시지:', error.response.statusText);
      console.error('응답 데이터:', error.response.data);
      
      switch (error.response.status) {
        case 401:
          console.error('💡 해결방법: API 키가 잘못되었습니다.');
          break;
        case 403:
          console.error('💡 해결방법: API 권한이 없거나 할당량이 초과되었습니다.');
          break;
        case 429:
          console.error('💡 해결방법: 요청 한도 초과. 잠시 후 다시 시도하세요.');
          break;
        case 500:
          console.error('💡 해결방법: 서버 오류. 잠시 후 다시 시도하세요.');
          break;
      }
    }
    
    return {
      success: false,
      error: error.message,
      rawResponse: null
    };
  }
}

/**
 * AI 파싱 결과 검증
 * @param {Object} jsonData - 검증할 JSON 데이터
 * @returns {Object} - 검증 결과
 */
export function validateParsedData(jsonData) {
  const issues = [];
  const summary = {
    characterName: jsonData.name || '❌ 없음',
    birthDate: jsonData.birth || '❌ 없음',
    skillCount: 0,
    enhancementSkills: [],
    passiveCount: 0
  };

  // 스킬 개수 확인
  if (jsonData.sync3) {
    const skills = Object.keys(jsonData.sync3).filter(k => k.startsWith('skill') || k === 'def');
    summary.skillCount = skills.length;
    
    // 각 스킬 구조 검증
    skills.forEach(skillKey => {
      const skill = jsonData.sync3[skillKey];
      if (skill) {
        if (!skill.skilltype) issues.push(`${skillKey}: skilltype 누락`);
        if (!skill.skill) issues.push(`${skillKey}: skill 누락`);
        if (typeof skill.coin !== 'number') issues.push(`${skillKey}: coin이 숫자가 아님`);
        if (!skill.hit) issues.push(`${skillKey}: hit 객체 누락`);
        if (typeof skill.coinpower !== 'number') issues.push(`${skillKey}: coinpower가 숫자가 아님`);
        if (typeof skill.weight !== 'number') issues.push(`${skillKey}: weight가 숫자가 아님`);
      }
    });
    
    // 강화 스킬 확인
    const enhancementKeys = Object.keys(jsonData.sync3).filter(k => k.startsWith('Enhancement'));
    summary.enhancementSkills = enhancementKeys;
    
    // 패시브 개수
    summary.passiveCount = (jsonData.sync3.pass1?.length || 0) + (jsonData.sync3.pass2?.length || 0);
  }

  return {
    summary,
    issues,
    isValid: issues.length === 0
  };
}