/**
 * 스킬 타입과 동기화에 따른 이미지 파일명 반환
 * 순서: 1스킬, 2스킬, 3스킬, 방어스킬
 */
function getSkillImageFileName(
  identityId: number,
  skillSeq: number,
  synchronization: number
): string {
  const skillIndex = skillSeq - 1; // 1->0, 2->1, 3->2, 4->3
  const fileNum = identityId + skillIndex;

  // DEFENSE(4) + 4동기화일 때 _4 접미사 시도
  if (skillSeq === 4 && synchronization === 1) {
    return `${fileNum}_4.png`;
  }
  return `${fileNum}.png`;
}

/**
 * sinner/identity 폴더명을 실제 경로용으로 변환 (underscore -> space)
 */
function toFolderName(engName: string): string {
  return engName.replace(/_/g, " ");
}

/**
 * 스킬 이미지 전체 경로 반환
 * getEngName으로 변환된 characterEng, identityFolderEng 사용
 */
export function getSkillImagePath(
  identityId: number | undefined,
  characterEng: string | undefined,
  identityFolderEng: string | undefined,
  skillSeq: number,
  synchronization: number
): string | null {
  if (identityId == null || !characterEng || !identityFolderEng) {
    return null;
  }

  const fileName = getSkillImageFileName(identityId, skillSeq, synchronization);
  const sinnerFolder = encodeURIComponent(toFolderName(characterEng));
  const identityFolder = encodeURIComponent(toFolderName(identityFolderEng));
  return `/assets/drive/sinners/${sinnerFolder}/${identityFolder}/${fileName}`;
}
