import type { Metadata } from "next";
import { NoticePanel } from "@/components/admin/NoticePanel";
import { TierPanel } from "@/components/admin/TierPanel";
import { UploadPanel } from "@/components/admin/UploadPanel";

export const metadata: Metadata = {
  title: "관리자 - 단빵숲",
  robots: { index: false, follow: false },
};

const AdminPage = () => {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-4 text-white">
      <h1 className="font-pretendard-bold text-2xl">관리자</h1>
      <UploadPanel kind="identity" />
      <UploadPanel kind="ego" />
      <TierPanel tierType="reroll" />
      <TierPanel tierType="keyword" />
      <NoticePanel />
    </div>
  );
};

export default AdminPage;
