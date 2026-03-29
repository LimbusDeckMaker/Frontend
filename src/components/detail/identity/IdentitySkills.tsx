import IdentitySkillCard from "./IdentitySkillCard";
import useStore from "@/zustand/store";
import { Skill } from "@/interfaces/identityDetail";

interface Props {
  identitySkills: Skill[][];
  identityId?: number;
  character?: string;
  identityName?: string;
}

const IdentitySkills = ({ identitySkills, identityId, character, identityName }: Props) => {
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
        return "DEFENSE";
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
          identityId={identityId}
          character={character}
          identityName={identityName}
        />
      ))}
    </div>
  );
};


export default IdentitySkills;
