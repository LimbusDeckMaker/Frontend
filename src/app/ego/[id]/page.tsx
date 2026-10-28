import type { Metadata } from "next";
import EgoTabs from "@/components/detail/ego/EgoTabs";
import { getEgoDetail } from "@/api/detailApi";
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
    return { title: "잘못된 에고 - 단빵숲" };
  }

  try {
    const detail = await getEgoDetail(numericId);
    const name: string = detail?.name ?? detail?.nameEn ?? `에고 ${id}`;
    const character: string = detail?.character ?? "";
    const grade = detail?.grade;
    const season = detail?.season;

    const titleParts = [character && `[${character}]`, name].filter(Boolean);
    const title = `${titleParts.join(" ")} E.G.O - 단빵숲`;

    const descParts = [
      character,
      name,
      grade ? `${grade}등급 E.G.O` : "E.G.O",
      season ? `시즌 ${season}` : null,
      "스킬 · 자원 · 침식 정보",
    ].filter(Boolean);
    const description = descParts.join(" · ");

    const image: string | undefined =
      detail?.zoomImage ?? detail?.image ?? undefined;

    const canonical = `/ego/${id}`;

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
      title: `에고 ${id} - 단빵숲`,
      alternates: { canonical: `/ego/${id}` },
    };
  }
}

export default function EgoDetailPage() {
  return (
    <div className="w-full mb-8 overflow-visible">
      <WideAd className="mb-6" />
      <EgoTabs />
      <AdUnit slot={ADSENSE_SLOT.DETAIL_MULTIPLEX} format="autorelaxed" className="mt-8 min-h-[250px]" />
    </div>
  );
}
