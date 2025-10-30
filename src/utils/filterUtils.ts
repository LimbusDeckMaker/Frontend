// 클라이언트 사이드 필터링 유틸리티
// 캐시된 전체 데이터를 필터링하는 함수들

import { IdentityOptions, Identity } from "@/interfaces/identity";
import { EgoOptions, EgoData } from "@/interfaces/ego";
import { PasiveOptions, PassiveData } from "@/interfaces/passive";

/**
 * Identity 필터링 함수
 * @param allIdentities - 전체 Identity 데이터
 * @param options - 필터링 옵션
 * @returns 필터링된 Identity 배열
 */
export function filterIdentities(
  allIdentities: Identity[],
  options: IdentityOptions
): Identity[] {
  return allIdentities.filter((identity) => {
    // 수감자 필터 (sinner)
    if (options.sinner && options.sinner.length > 0) {
      if (!options.sinner.includes(identity.character)) {
        return false;
      }
    }

    // 시즌 필터 (season)
    if (options.season && options.season.length > 0) {
      if (!options.season.includes(identity.season.toString())) {
        return false;
      }
    }

    // 등급 필터 (grade)
    if (options.grade && options.grade.length > 0) {
      if (!options.grade.includes(identity.grade.toString())) {
        return false;
      }
    }
    // 소속 필터 (affiliation)
    if (options.affiliation && options.affiliation.length > 0) {
      if (!options.affiliation.includes(identity.affiliation)) {
        return false;
      }
    }

    // 키워드 필터 (keyword)
    if (options.keyword && options.keyword.length > 0) {
      const hasKeyword = options.keyword.some((kw) =>
        identity.keyword.includes(kw)
      );
      if (!hasKeyword) {
        return false;
      }
    }

    // 기타 키워드 필터 (etcKeyword) - keyword 배열에서 검색
    if (options.etcKeyword && options.etcKeyword.length > 0) {
      const hasEtcKeyword = options.etcKeyword.some((kw) =>
        identity.keyword.includes(kw)
      );
      if (!hasEtcKeyword) {
        return false;
      }
    }

    // 속성 필터 (resources)
    if (options.resources && options.resources.length > 0) {
      const hasResource = options.resources.some((res) =>
        identity.resources.includes(res)
      );
      if (!hasResource) {
        return false;
      }
    }

    // 공격 타입 필터 (types)
    if (options.types && options.types.length > 0) {
      const hasType = options.types.some((type) =>
        identity.types.includes(type)
      );
      if (!hasType) {
        return false;
      }
    }

    // 속도 범위 필터 (minSpeed, maxSpeed)
    if (typeof options.minSpeed === 'number' && identity.minSpeed < options.minSpeed) {
      return false;
    }
    if (typeof options.maxSpeed === 'number' && identity.maxSpeed > options.maxSpeed) {
      return false;
    }

    // 가중치 범위 필터 (minWeight, maxWeight)
    if (typeof options.minWeight === 'number' && identity.minWeight < options.minWeight) {
      return false;
    }
    if (typeof options.maxWeight === 'number' && identity.maxWeight > options.maxWeight) {
      return false;
    }

    return true;
  });
}

/**
 * E.G.O 필터링 함수
 * @param allEgos - 전체 E.G.O 데이터
 * @param options - 필터링 옵션
 * @returns 필터링된 E.G.O 배열
 */
export function filterEgos(allEgos: EgoData[], options: EgoOptions): EgoData[] {
  return allEgos.filter((ego: EgoData & { 
    character?: string;
    season?: number;
    grade?: number | string;
    keyword?: string[];
    etcKeyword?: string[];
    resources?: string[];
    types?: string[];
    weight?: number;
  }) => {
    // 수감자 필터 (sinner)
    if (options.sinner && options.sinner.length > 0) {
      if (!options.sinner.includes(ego.character)) {
        return false;
      }
    }

    // 시즌 필터 (season)
    if (options.season && options.season.length > 0) {
      if (ego.season !== undefined && !options.season.includes(ego.season.toString())) {
        return false;
      }
    }

    // 등급 필터 (grade)
    if (options.grade && options.grade.length > 0) {
      if (!options.grade.includes(ego.grade.toString())) {
        return false;
      }
    }

    // 키워드 필터 (keyword)
    if (options.keyword && options.keyword.length > 0) {
      const hasKeyword = options.keyword.some((kw) =>
        ego.keyword?.includes(kw)
      );
      if (!hasKeyword) {
        return false;
      }
    }

    // 기타 키워드 필터 (etcKeyword)
    if (options.etcKeyword && options.etcKeyword.length > 0) {
      const hasEtcKeyword = options.etcKeyword.some((kw) =>
        ego.etcKeyword?.includes(kw)
      );
      if (!hasEtcKeyword) {
        return false;
      }
    }

    // 속성 필터 (resources)
    if (options.resources && options.resources.length > 0) {
      const hasResource = options.resources.some((res) =>
        ego.resources?.includes(res)
      );
      if (!hasResource) {
        return false;
      }
    }

    // 공격 타입 필터 (types)
    if (options.types && options.types.length > 0) {
      const hasType = options.types.some((type) => ego.types?.includes(type));
      if (!hasType) {
        return false;
      }
    }

    // 가중치 범위 필터 (minWeight, maxWeight)
    if (options.minWeight !== undefined && ego.weight !== undefined && ego.weight < options.minWeight) {
      return false;
    }
    if (options.maxWeight !== undefined && ego.weight !== undefined && ego.weight > options.maxWeight) {
      return false;
    }

    return true;
  });
}

/**
 * Passive 필터링 함수
 * @param allPassives - 전체 Passive 데이터
 * @param options - 필터링 옵션
 * @returns 필터링된 Passive 배열
 */
export function filterPassives(
  allPassives: PassiveData[],
  options: PasiveOptions
): PassiveData[] {
  return allPassives.filter((passive: PassiveData & {
    sinnerName?: string;
    season?: number;
    grade?: number | string;
    keyword?: string[];
    resources?: string[];
    activeCond?: string;
    etcKeyword?: string[];
  }) => {
    // 수감자 필터 (sinner)
    if (options.sinner && options.sinner.length > 0) {
      if (!options.sinner.includes(passive.sinnerName)) {
        return false;
      }
    }

    // 시즌 필터 (season)
    if (options.season && options.season.length > 0) {
      if (!options.season.includes(passive.season.toString())) {
        return false;
      }
    }

    // 등급 필터 (grade)
    if (options.grade && options.grade.length > 0) {
      if (!options.grade.includes(passive.grade.toString())) {
        return false;
      }
    }

    // 키워드 필터 (keyword)
    if (options.keyword && options.keyword.length > 0) {
      const hasKeyword = options.keyword.some((kw) =>
        passive.keyword?.includes(kw)
      );
      if (!hasKeyword) {
        return false;
      }
    }

    // 속성 필터 (resources) - passive 스킬 정보에서 확인
    if (options.resources && options.resources.length > 0) {
      const hasResource = passive.identitySkillLevelInfos?.some(
        (levelInfo) =>
          levelInfo.identitySkillInfos?.some((skill) =>
            options.resources.some((res) => skill.resource?.[res] > 0)
          )
      );
      if (!hasResource) {
        return false;
      }
    }

    // 발동 조건 필터 (activeConds)
    if (options.activeConds) {
      const hasActiveCond = passive.identitySkillLevelInfos?.some(
        (levelInfo) =>
          levelInfo.identitySkillInfos?.some(
            (skill) =>
              skill.activeCond &&
              skill.activeCond
                .toLowerCase()
                .includes(options.activeConds.toLowerCase())
          )
      );
      if (!hasActiveCond) {
        return false;
      }
    }

    // 기타 키워드 필터 (etcKeyword)
    if (options.etcKeyword && options.etcKeyword.length > 0) {
      const hasEtcKeyword = options.etcKeyword.some((kw) =>
        passive.etcKeyword?.includes(kw)
      );
      if (!hasEtcKeyword) {
        return false;
      }
    }

    return true;
  });
}
