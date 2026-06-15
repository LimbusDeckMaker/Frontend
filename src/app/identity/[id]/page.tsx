import type { Metadata } from "next";
import IdentityTabs from "@/components/detail/identity/identityTab/IdentityTabs";
import { getIdentityDetail } from "@/api/detailAPI";

const BASE_URL = "https://baslimbus.info";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isFinite(numericId)) {
    return { title: "잘못된 인격 - 단빵숲" };
  }

  try {
    const detail = await getIdentityDetail(numericId);
    const name: string = detail?.name ?? detail?.nameEn ?? `인격 ${id}`;
    const character: string = detail?.character ?? "";
    const grade = detail?.grade;
    const season = detail?.season;

    const titleParts = [character && `[${character}]`, name].filter(Boolean);
    const title = `${titleParts.join(" ")} - 단빵숲`;

    const descParts = [
      character,
      name,
      grade ? `${grade}등급` : null,
      season ? `시즌 ${season}` : null,
      "스킬 · 패시브 · 키워드 정보",
    ].filter(Boolean);
    const description = descParts.join(" · ");

    const image: string | undefined =
      detail?.afterProfileImage ??
      detail?.afterImage ??
      detail?.beforeImage ??
      undefined;

    const canonical = `/identity/${id}`;

    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: `${BASE_URL}${canonical}`,
        siteName: "단빵숲",
        images: image ? [image] : ["/logo.webp"],
        locale: "ko_KR",
        type: "article",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: image ? [image] : ["/logo.webp"],
      },
    };
  } catch {
    return {
      title: `인격 ${id} - 단빵숲`,
      alternates: { canonical: `/identity/${id}` },
    };
  }
}

export default function IdentityDetailPage() {
  return (
    <div className="w-full mb-8 overflow-visible">
      <IdentityTabs />
    </div>
  );
}

export const runtime = "edge";
