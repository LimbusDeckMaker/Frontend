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

  // 변환된 배열을 저장
  const processedIdentitySkills = splitIntoPairs(identitySkills);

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
        />
      ))}
    </div>
  );
};


export default IdentitySkills;
