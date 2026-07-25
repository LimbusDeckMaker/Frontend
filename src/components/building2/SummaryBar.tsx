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
    <section className="mt-[50px] flex h-14 items-center justify-between rounded-[1px] bg-[#170c0a] px-[52px]">
      <div className="flex items-center gap-[35px]">
        <span className="text-2xl font-bold leading-8 text-[#996633]">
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
        <span className="text-2xl font-bold leading-8 text-[#996633]">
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
    <span className="relative inline-flex min-w-[14px] items-center justify-start text-2xl font-normal leading-8">
      {isGlowing && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#996633] blur-[5px]"
        />
      )}
      <span
        className={`relative ${isActive ? "text-[#ffd7ac]" : "text-[#6d421a]"}`}
      >
        {value}
      </span>
    </span>
  );
}
