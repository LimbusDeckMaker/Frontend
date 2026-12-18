"use client";

import { useEffect, useState } from "react";
import { ADMIN_API, latestCodeBySinner, type UploadKind } from "./adminApi";

/** 목록 응답에서 게임 번호가 들어 있는 이미지 필드 */
const IMAGE_FIELD = { identity: "beforeImage", ego: "image" } as const;

/** 수감자별 최신 게임 번호 표시 (기존 /dictionary/{identity|ego} 목록의 이미지 파일명에서 계산). */
export const LatestIds = ({ kind }: { kind: UploadKind }) => {
  const [latest, setLatest] = useState<ReturnType<typeof latestCodeBySinner>>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    fetch(ADMIN_API.listUrl(kind))
      .then(async (res) => {
        if (!res.ok) throw new Error(`조회 실패 (${res.status})`);
        const rows: Record<string, string>[] = await res.json();
        setLatest(
          latestCodeBySinner(
            rows.map((r) => ({
              character: r.character,
              image: r[IMAGE_FIELD[kind]],
            })),
          ),
        );
      })
      .catch((e) => setError(e instanceof Error ? e.message : "알 수 없는 오류"));
  }, [kind]);

  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="font-pretendard-bold">수감자별 최신 번호</p>
      {error && <p className="text-red-400">{error}</p>}
      {!latest && !error && <p className="text-white/60">불러오는 중...</p>}
      {latest && (
        <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {latest.map(({ character, code }) => (
            <li key={character}>
              {character}: {code}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
