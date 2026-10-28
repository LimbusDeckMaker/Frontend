import type { Metadata } from "next";
import IdentityTabs from "@/components/detail/identity/identity-tab/IdentityTabs";
import { getIdentityDetail } from "@/api/detailApi";
import { AdUnit } from "@/components/main/ad/AdUnit";
import { WideAd } from "@/components/main/ad/WideAd";
import { SITE_URL, SITE_NAME, ADSENSE_SLOT } from "@/constants/siteConfig";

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
        url: `${SITE_URL}${canonical}`,
        siteName: SITE_NAME,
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
      <WideAd className="mb-6" />
      <IdentityTabs />
      <AdUnit slot={ADSENSE_SLOT.DETAIL_MULTIPLEX} format="autorelaxed" className="mt-8 min-h-[250px]" />
    </div>
  );
}
