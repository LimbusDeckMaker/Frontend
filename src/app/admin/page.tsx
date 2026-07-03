import type { Metadata } from "next";
import { ButtonBar } from "@/components/admin/ButtonBar";
import FilterBar from "@/components/admin/FilterBar";
import { AdminCard } from "@/components/admin/AdminCard";

export const metadata: Metadata = {
  title: "관리자 - 단빵숲",
  robots: { index: false, follow: false },
};

const AdminPage = () => {
  return (
    <div className="bg-primary-500 w-[1000px] min-h-screen mx-auto p-4 flex flex-col gap-4">
      <FilterBar />

      <ButtonBar />

      <div className="mt-8 flex flex-col gap-4 z-0">
        <AdminCard /> <AdminCard /> <AdminCard />
      </div>
    </div>
  );
};

export default AdminPage;
