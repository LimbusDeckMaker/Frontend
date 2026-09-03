export interface EgoDetail {
  id: number;
  character: string;
  characterEn?: string;
  name: string;
  nameEn?: string;
  image: string | null;
  zoomImage: string | null;
  corImage: string | null;
  grade: string;
  season: number;
  resistance: string[];
  keyword: string[];
  passive: Passive;
  releaseDate: string;
  obtainingMethod: string;
  cost: number[];
  egoskills: EgoSkill[];
  egoCorSkills: EgoSkill[];
}

export interface Passive {
  name: string;
  content: string;
}

export interface EgoSkill {
  name: string;
  power: string;
  mentalConsume: number;
  atkType: string;
  resource: string;
  skillPower: number;
  coinPower: number;
  coinNum: number;
  atkWeight: number;
  construeLevel: number;
  normalEffect: string;
  coin1Effect?: string;
  coin2Effect?: string;
  coin3Effect?: string;
  coin4Effect?: string;
  coin5Effect?: string;
}
