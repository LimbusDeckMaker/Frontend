import EgoSkillCard from "./EgoSkillCard";
import useStore from "@/zustand/store";

interface Props {
  EgoSkills: {
    EgoSkill1s: Skill[][];
    EgoSkill2s: Skill[][];
  };
  /** 에고 `zoomImage` — 스킬 카드 우측 `_awaken_profile` / `_erosion_profile` 경로 생성 */
  profileBaseImageUrl: string;
  keywords: string[];
}

interface Skill {
  name: string;
  power: string;
  mentalConsume: number; // 정신력 소모량
  atkType: string;
  resource: string;
  skillPower: number;
  coinPower: number;
  atkWeight: number;
  construeLevel: number;
  coinNum: number;
  normalEffect: string;
  coin1Effect: string;
  coin2Effect: string;
  coin3Effect: string;
  coin4Effect: string;
  coin5Effect: string;
}

const EgoSkills = ({ EgoSkills, profileBaseImageUrl, keywords }: Props) => {
  const { EgoSkill1s, EgoSkill2s } = EgoSkills;
  const synchronization = useStore((state) => state.synchronizationState);

  return (
    <div className="relative flex flex-col gap-2 overflow-hidden rounded-lg pl-2">
      {EgoSkill1s.map((skills, idx) => {
        // 한 스킬의 동기화 단계(2~3개)를 한 카드로 묶음
        const chunkSize = skills.length || 1;
        const chunks: Skill[][] = [];
        for (let i = 0; i < skills.length; i += chunkSize) {
          chunks.push(skills.slice(i, i + chunkSize));
        }
        return chunks.map((chunk, chunkIdx) => (
          <EgoSkillCard
            key={`awakening-${idx}-${chunkIdx}`}
            type="Awakening"
            synchronization={synchronization.synchronization}
            skill={chunk}
            profileBaseImageUrl={profileBaseImageUrl}
            keywords={keywords}
          />
        ));
      })}
      {EgoSkill2s.map((skills, idx) => {
        const chunkSize = skills.length || 1;
        const chunks: Skill[][] = [];
        for (let i = 0; i < skills.length; i += chunkSize) {
          chunks.push(skills.slice(i, i + chunkSize));
        }
        return chunks.map((chunk, chunkIdx) => (
          <EgoSkillCard
            key={`corrosion-${idx}-${chunkIdx}`}
            type="Corrosion"
            synchronization={synchronization.synchronization}
            skill={chunk}
            profileBaseImageUrl={profileBaseImageUrl}
            keywords={keywords}
          />
        ));
      })}
    </div>
  );
};

export default EgoSkills;
