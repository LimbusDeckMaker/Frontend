/** 도감 페이지 상단 타이틀 — Pretendard Regular, 넓은 자간 (PC 전용) */
const DictionaryTitle = ({ children }: { children: string }) => (
  <h1 className="hidden lg:block mb-12 whitespace-nowrap font-pretendard-regular text-[100px] leading-none tracking-[0.15em] text-primary-200">
    {children}
  </h1>
);

export default DictionaryTitle;
