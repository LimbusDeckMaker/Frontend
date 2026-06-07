// 관리자 권한을 가진 Discord ID 목록.
// 여기에 등록된 사용자만 리뷰 '삭제' 버튼 노출 및 타인 리뷰 삭제가 가능하다.
export const adminIds: string[] = [
  "251723895516823553", // 박지호
  "725347095250337823", // 명자
  "413217460196605982", // 표정문
];

export const isAdmin = (discordId?: string | null): boolean =>
  !!discordId && adminIds.includes(discordId);
