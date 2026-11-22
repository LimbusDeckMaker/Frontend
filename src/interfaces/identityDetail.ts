export interface IdentityDetail {
  id: number;
  character: string;
  /** 인격 표시명 (한글 등) */
  name: string;
  /** 인격 폴더명 등 경로용 영문 — 예: `Heishou Pack - Wei Branch` */
  nameEn?: string;
  /** 캐릭터 폴더명 경로용 영문 — 예: `Don Quixote` */
  characterNameEn?: string;
  /** 인격 서브폴더 경로용 영문 (`nameEn`과 동일 케이스 많음) */
  identityNameEn?: string;
  beforeImage: string | null;
  beforeZoomImage: string | null;
  afterImage: string | null;
  afterZoomImage: string | null;
  afterProfileImage: string;
  affiliation: string | string[];
  grade: number;
  season: number;
  releaseDate: string;
  obtainingMethod: string;
  resistance: string[];
  keyword: string[];
  status: {
    life: string;
    speed: string;
    defend: string;
  };
  identitySkill1s: Skill[];
  identitySkill2s: Skill[];
  identitySkill3s: Skill[];
  identityDefSkills: Skill[];
  identityPassives: IdentityPassiveInfo[];
}

export interface Skill {
  name: string;
  power: string;
  type: string;
  resource: string;
  skillSeq: number;
  quantity: number | null;
  skillPower: number;
  coinPower: number;
  coinNum: number;
  atkWeight: number;
  level: number;
  normalEffect: string;
  coin1Effect: string;
  coin2Effect: string;
  coin3Effect: string;
  coin4Effect: string;
  coin5Effect: string;
  playableDescription?: string;
}

export interface IdentityPassiveInfo {
  name: string;
  isMain: boolean;
  resource: string[];
  resQuantity: number[];
  activeCond: string;
  effect: string;
  level: number;
}
