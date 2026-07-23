import { useMemo } from "react";
import IdentitySkillCard from "./IdentitySkillCard";
import { useSyncStore } from "@/zustand/useSyncStore";
import { Skill } from "@/interfaces/identityDetail";

interface Props {
  identitySkills: Skill[][];
  /** API 일러스트 URL — 스킬 PNG 경로의 기본 번호·폴더 파싱에 사용 */
  beforeImage?: string | null;
  /** 경로용 — 예: `Don Quixote` (`beforeImage` 파싱 실패 시) */
  characterNameEn?: string;
  /** 경로용 — 예: `Heishou Pack - Wei Branch` */
  identityNameEn?: string;
  keywords: string[];
}

const IdentitySkills = ({
  identitySkills,
  beforeImage,
  characterNameEn,
  identityNameEn,
  keywords,
}: Props) => {
  const synchronization = useSyncStore((state) => state.synchronization);

  const processedIdentitySkills = useMemo(() => {
    // identitySkill3s 등은 [슬롯A_lv3, 슬롯B_lv3, ..., 슬롯A_lv4, 슬롯B_lv4, ...] 형태로 옴.
    // level 값을 기준으로 그룹을 나눈 뒤, 동일 슬롯 인덱스끼리 묶어
    // IdentitySkillCard가 받을 [lv3버전, lv4버전] 쌍을 만든다.
    const result: Skill[][] = [];

    for (const skills of identitySkills) {
      if (skills.length === 0) continue;

      // level 값 목록 (순서 보존, 중복 제거)
      const levels = [...new Set(skills.map((s) => s.level))];

      if (levels.length <= 1) {
        // level이 하나뿐이면 각 스킬을 그대로 카드 하나씩으로
        skills.forEach((s) => result.push([s]));
      } else {
        // level별로 묶기
        const skillsByLevel = new Map<number, Skill[]>();
        for (const lv of levels) {
          skillsByLevel.set(lv, skills.filter((s) => s.level === lv));
        }
        // 각 level 안의 슬롯 수 (= 스킬 종류 수)
        const slotCount = skillsByLevel.get(levels[0])!.length;
        for (let slot = 0; slot < slotCount; slot++) {
          // 같은 슬롯 인덱스의 모든 level 버전을 하나의 카드에 묶음
          const pair: Skill[] = levels
            .map((lv) => skillsByLevel.get(lv)?.[slot])
            .filter((s): s is Skill => s !== undefined);
          result.push(pair);
        }
      }
    }

    return result;
  }, [identitySkills]);

  /**
   * 같은 skillSeq(1~4) 카드가 2장 이상일 때 행 순번·총개수.
   * 첫 장은 `…NN.png`, 둘째 장부터는 `…NN_N.png` 우선 (수비 04/04_4 포함 동일 규칙).
   */
  const duplicateSkillMeta = useMemo(() => {
    const countBySeq = new Map<number, number>();
    processedIdentitySkills.forEach((skills) => {
      const seq = skills[0]?.skillSeq;
      if (seq === undefined || seq <= 0) return;
      countBySeq.set(seq, (countBySeq.get(seq) ?? 0) + 1);
    });

    const rankBySeqAndIndex = new Map<number, Map<number, number>>();
    const nextRankBySeq = new Map<number, number>();

    processedIdentitySkills.forEach((skills, index) => {
      const seq = skills[0]?.skillSeq;
      if (seq === undefined || seq <= 0) return;
      if ((countBySeq.get(seq) ?? 0) < 2) return;

      if (!rankBySeqAndIndex.has(seq)) {
        rankBySeqAndIndex.set(seq, new Map());
        nextRankBySeq.set(seq, 0);
      }
      const r = nextRankBySeq.get(seq) ?? 0;
      rankBySeqAndIndex.get(seq)!.set(index, r);
      nextRankBySeq.set(seq, r + 1);
    });

    return { countBySeq, rankBySeqAndIndex };
  }, [processedIdentitySkills]);

  // skillSeq에 따라 type을 설정하는 함수
  const getTypeBySkillSeq = (skillSeq: number) => {
    switch (skillSeq) {
      case 1:
        return "Skill 1";
      case 2:
        return "Skill 2";
      case 3:
        return "Skill 3";
      case 4:
        return "Defense";
      default:
        return "Unknown Skill";
    }
  };

  return (
    <div className="relative flex flex-col gap-2 overflow-hidden rounded-lg pl-2">
      {processedIdentitySkills.map((skills, index) => (
        <IdentitySkillCard
          key={index}
          type={getTypeBySkillSeq(skills[0]?.skillSeq || 0)}
          synchronization={synchronization}
          skill={skills}
          referenceImageUrl={beforeImage}
          characterNameEn={characterNameEn}
          identityNameEn={identityNameEn}
          keywords={keywords}
          skillDuplicateRank={
            skills[0]?.skillSeq != null
              ? duplicateSkillMeta.rankBySeqAndIndex
                .get(skills[0].skillSeq)
                ?.get(index)
              : undefined
          }
          skillDuplicateCount={
            skills[0]?.skillSeq != null
              ? duplicateSkillMeta.countBySeq.get(skills[0].skillSeq)
              : undefined
          }
        />
      ))}
    </div>
  );
};


export default IdentitySkills;
