import type { Metadata } from "next";
import AprilFool from "@/components/event/AprilFool";

export const metadata: Metadata = {
  title: "만우절 이벤트 - 단빵숲",
  alternates: { canonical: "/aprilFool" },
};

const AprilFoolPage = () => {
  return (
    <main className="min-h-screen bg-black">
      <AprilFool />
    </main>
  );
};

export default AprilFoolPage;
