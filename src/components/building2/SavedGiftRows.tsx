import SavedGiftIcon from "./SavedGiftIcon";

export default function SavedGiftRows() {
  return (
    <section className="relative ml-[16px] mt-[50px] h-[163px] w-[1230px]">
      <p className="absolute left-[3px] top-0 text-pc-body leading-[23px] text-primary-200">
        ※에고기프트 체크리스트는 미획득, 획득 2가지 형태로 표기 가능합니다.
      </p>
      <div className="absolute right-0 top-0 flex h-[34px] w-[180px] rounded-[2px] bg-primary-400">
        <button
          type="button"
          className="h-full w-[90px] rounded-[2px] bg-primary-200 text-pc-body font-bold text-primary-100"
        >
          등급순
        </button>
        <button
          type="button"
          className="h-full w-[90px] text-pc-body font-bold text-primary-200"
        >
          키워드순
        </button>
      </div>

      <div className="absolute bottom-0 left-0 h-[120px] w-full rounded-[1px] bg-primary-500">
        <div className="absolute left-[31px] top-[17px] flex gap-[10px]">
          {Array.from({ length: 3 }).map((_, index) => (
            <SavedGiftIcon key={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
