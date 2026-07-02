import { fetchClient } from "./fetchClient";
import { CACHE_TIME } from "@/constants/cacheTime";
import type { Identity } from "@/interfaces/identity";

/** my-identity 목록에 전체 인격 목록의 grade를 병합해 반환 */
export const getAllIdentity = async (): Promise<Identity[]> => {
  const [myIdentityResult, identityResult] = await Promise.all([
    fetchClient.get<Identity[] | { list?: Identity[] }>(
      "/dictionary/my-identity",
      { revalidate: CACHE_TIME.ALL, tags: ["identities"] }
    ),
    fetchClient.get<Identity[] | { list?: Identity[] }>(
      "/dictionary/identity",
      { revalidate: CACHE_TIME.ALL, tags: ["identities"] }
    ),
  ]);

  // 배열 보장
  const myIdentityList = Array.isArray(myIdentityResult)
    ? myIdentityResult
    : (myIdentityResult.list ?? []);
  const identityList = Array.isArray(identityResult)
    ? identityResult
    : (identityResult.list ?? []);

  const gradeById = new Map(
    identityList.map((identity) => [identity.id, identity.grade])
  );

  return myIdentityList.map((identity) => ({
    ...identity,
    grade: gradeById.get(identity.id) ?? identity.grade,
  }));
};
