import { useMemo } from "react";
import IdentitySkillCard from "./IdentitySkillCard";
import useStore from "@/zustand/store";
import { Skill } from "@/interfaces/identityDetail";

interface Props {
  identitySkills: Skill[][];
  /** API 일러스트 URL — 스킬 PNG 경로의 기본 번호·폴더 파싱에 사용 */
  beforeImage?: string;
  /** 경로용 — 예: `Don Quixote` (`beforeImage` 파싱 실패 시) */
  characterNameEn?: string;
  /** 경로용 — 예: `Heishou Pack - Wei Branch` */
  identityNameEn?: string;
}

const IdentitySkills = ({
  identitySkills,
  beforeImage,
  characterNameEn,
  identityNameEn,
}: Props) => {
  const synchronization = useStore((state) => state.synchronizationState.synchronization);

  // 배열을 크기가 2인 배열로 변환하는 함수
  const splitIntoPairs = (skillsArray: Skill[][]): Skill[][] => {
    const result: Skill[][] = [];
    for (const skills of skillsArray) {
      for (let i = 0; i < skills.length; i += 2) {
        result.push(skills.slice(i, i + 2));
      }
    }
    return result;
  };

  const processedIdentitySkills = useMemo(
    () => splitIntoPairs(identitySkills),
    [identitySkills]
  );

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
    const nextRank = new Map<number, number>();

    processedIdentitySkills.forEach((skills, index) => {
      const seq = skills[0]?.skillSeq;
      if (seq === undefined || seq <= 0) return;
      if ((countBySeq.get(seq) ?? 0) < 2) return;

      if (!rankBySeqAndIndex.has(seq)) {
        rankBySeqAndIndex.set(seq, new Map());
        nextRank.set(seq, 0);
      }
      const r = nextRank.get(seq) ?? 0;
      rankBySeqAndIndex.get(seq)!.set(index, r);
      nextRank.set(seq, r + 1);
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
    <div className="relative flex flex-col gap-2 overflow-hidden rounded-lg px-2">
      {processedIdentitySkills.map((skills, index) => (
        <IdentitySkillCard
          key={index}
          type={getTypeBySkillSeq(skills[0]?.skillSeq || 0)}
          synchronization={synchronization}
          skill={skills}
          referenceImageUrl={beforeImage}
          characterNameEn={characterNameEn}
          identityNameEn={identityNameEn}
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
