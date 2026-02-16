import IdentitySkillCard from "./IdentitySkillCard";
import useStore from "@/zustand/store";
import { Skill } from "@/interfaces/identityDetail";

interface Props {
  identitySkills: Skill[][];
}

const IdentitySkills = ({ identitySkills }: Props) => {
  const synchronization = useStore((state) => state.synchronizationState);

  /** 각 스킬 슬롯(1~4)에서 동기화 단계별 스킬 배열을 추출 */
  const processedSkills: Skill[][] = [];
  for (const skills of identitySkills) {
    if (skills.length > 0) {
      processedSkills.push(skills);
    }
  }

  const getTypeBySkillSeq = (skillSeq: number) => {
    switch (skillSeq) {
      case 1:
        return "1 Skill";
      case 2:
        return "2 Skill";
      case 3:
        return "3 Skill";
      case 4:
        return "DEFENSE";
      default:
        return "Unknown Skill";
    }
  };

  return (
    <div className="flex flex-col gap-0">
      {processedSkills.map((skills, index) => (
        <IdentitySkillCard
          key={index}
          type={getTypeBySkillSeq(skills[0]?.skillSeq || 0)}
          synchronization={synchronization.synchronization}
          skill={skills}
        />
      ))}
    </div>
  );
};

export default IdentitySkills;
