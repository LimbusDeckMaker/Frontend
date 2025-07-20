"use client";
import Image from "next/image";
import useGetEngName from "@/hooks/useGetEngName";

export interface PassiveData {
  skillName: string;
  resource: string;
  resourceNum: number;
  activeCond: string;
  effect?: string;
  skillType: string;
}
export default function DeckBuildingPassive({
  passives,
}: {
  passives: PassiveData[];
}) {
  const getEngName = useGetEngName();
  if (!passives) {
    return null;
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="text-primary-100 text-xl sm:text-2xl md:text-3xl">
        패시브
      </div>
      <div className="flex flex-col gap-2 bg-primary-400 text-white p-2 rounded-lg">
        {passives.map((p, idx) => {
          const resourceEngName = getEngName(p.resource);

          return (
            <div
              key={idx}
              className="border border-primary-200 p-2 flex justify-between items-center gap-2"
            >
              <div className="text-lg font-sansLight">{p.skillName}</div>
              <div className="flex items-center justify-center gap-2 font-sansLight">
                <Image
                  src={`/assets/resource/${resourceEngName}.webp`}
                  alt={resourceEngName}
                  className="inline-block w-auto h-6"
                  width={1024}
                  height={1024}
                  quality={10}
                  loading="lazy"
                />
                <span className="m-0 leading-none">{p.resourceNum}</span>
                <span className="m-0 leading-none">{p.activeCond}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
