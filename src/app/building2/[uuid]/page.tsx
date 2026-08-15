import type { Metadata } from "next";
import SavedDeckPageClient from "@/components/building2/SavedDeckPageClient";

export const metadata: Metadata = {
  title: "덱 빌딩 - 단빵숲",
  description: "저장된 덱 빌드를 확인하세요.",
  alternates: { canonical: "/building2" },
};

export default async function SavedBuild2Page({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) {
  const { uuid } = await params;
  return <SavedDeckPageClient uuid={uuid} />;
}
