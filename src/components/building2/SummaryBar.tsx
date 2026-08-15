import Image from "next/image";
import { RESOURCE_ITEMS, ATTACK_ITEMS } from "./constants";

export default function SummaryBar({
  resourceCounts,
  attackCounts,
}: {
  resourceCounts: number[];
  attackCounts: number[];
}) {
  return (
    <section className="ml-[16px] mt-[50px] flex h-[54px] w-[1230px] items-center justify-between rounded-[1px] bg-primary-500 px-[52px]">
      <div className="flex items-center gap-[35px]">
        <span className="text-pc-body-lg font-bold leading-8 text-primary-200">
          죄악 자원
        </span>
        <div className="flex items-center gap-[29px]">
          {RESOURCE_ITEMS.map((item, index) => (
            <div key={item.name} className="flex items-center gap-[5px]">
              <Image src={item.icon} alt={item.name} width={25} height={30} />
              <MetricValue value={resourceCounts[index]} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-[40px]">
        <span className="text-pc-body-lg font-bold leading-8 text-primary-200">
          공격 유형
        </span>
        <div className="flex items-center gap-[31px]">
          {ATTACK_ITEMS.map((item, index) => (
            <div key={item.name} className="flex items-center gap-[7px]">
              <Image src={item.icon} alt={item.name} width={30} height={26} />
              <MetricValue value={attackCounts[index]} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MetricValue({ value }: { value: number }) {
  const isActive = value > 0;
  const isGlowing = value >= 10;

  return (
    <span className="relative inline-flex min-w-[14px] items-center justify-start text-pc-body-lg font-normal leading-8">
      {isGlowing && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-200 blur-[5px]"
        />
      )}
      <span
        className={`relative ${isActive ? "text-primary-100" : "text-primary-300"}`}
      >
        {value}
      </span>
    </span>
  );
}
