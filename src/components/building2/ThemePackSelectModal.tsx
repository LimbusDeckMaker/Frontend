import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PackDto } from "@/api/deckBuildingApi";
import { THEME_PACK_DRAG_STEP, THEME_PACK_DRAG_THRESHOLD } from "./constants";
import { modulo } from "@/utils/building2";

export default function ThemePackSelectModal({
  floorIndex,
  packs,
  selectedPack,
  onClose,
  onSelect,
}: {
  floorIndex: number;
  packs: PackDto[];
  selectedPack: PackDto | null;
  onClose: () => void;
  onSelect: (pack: PackDto) => void;
}) {
  const selectedIndex = selectedPack
    ? Math.max(
        0,
        packs.findIndex((pack) => pack.id === selectedPack.id)
      )
    : 0;
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const listItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollSyncRef = useRef(false);
  const dragRef = useRef({
    isActive: false,
    startX: 0,
    currentX: 0,
    hasMoved: false,
    pressIndex: null as number | null,
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const item = listItemRefs.current[activeIndex];
    if (!item) return;
    scrollSyncRef.current = true;
    item.scrollIntoView({ block: activeIndex === 0 ? "start" : "center" });
    window.setTimeout(() => {
      scrollSyncRef.current = false;
    }, 160);
  }, [activeIndex]);

  const move = (delta: number) => {
    setActiveIndex((current) => modulo(current + delta, packs.length));
  };

  const startDrag = (clientX: number, pressIndex: number | null) => {
    dragRef.current = {
      isActive: true,
      startX: clientX,
      currentX: clientX,
      hasMoved: false,
      pressIndex,
    };
    setDragOffset(0);
    setIsDragging(true);
  };

  const updateDrag = (clientX: number) => {
    const drag = dragRef.current;
    if (!drag.isActive) return;
    drag.currentX = clientX;
    let delta = clientX - drag.startX;
    if (Math.abs(delta) > 8) drag.hasMoved = true;
    if (Math.abs(delta) >= THEME_PACK_DRAG_STEP) {
      const steps = Math.trunc(delta / THEME_PACK_DRAG_STEP);
      setActiveIndex((current) => modulo(current - steps, packs.length));
      drag.startX += steps * THEME_PACK_DRAG_STEP;
      delta = clientX - drag.startX;
    }
    setDragOffset(delta);
  };

  const endDrag = () => {
    const drag = dragRef.current;
    const delta = drag.currentX - drag.startX;
    if (!drag.hasMoved) {
      const rect = carouselRef.current?.getBoundingClientRect();
      const clickOffset = rect
        ? Math.max(
            -3,
            Math.min(
              3,
              Math.round(
                (drag.currentX - (rect.left + rect.width / 2)) /
                  THEME_PACK_DRAG_STEP
              )
            )
          )
        : 0;
      setActiveIndex((current) =>
        modulo(current + clickOffset, packs.length)
      );
    } else if (Math.abs(delta) >= THEME_PACK_DRAG_THRESHOLD) {
      setActiveIndex((current) =>
        modulo(current + (delta < 0 ? 1 : -1), packs.length)
      );
    }
    setDragOffset(0);
    setIsDragging(false);
    window.setTimeout(() => {
      dragRef.current = {
        isActive: false,
        startX: 0,
        currentX: 0,
        hasMoved: false,
        pressIndex: null,
      };
    }, 0);
  };

  const handleListScroll = () => {
    if (scrollSyncRef.current) return;
    const container = listRef.current;
    if (!container) return;
    const center =
      container.getBoundingClientRect().top + container.clientHeight / 2;
    let closestIndex = activeIndex;
    let closestDistance = Number.POSITIVE_INFINITY;
    listItemRefs.current.forEach((item, index) => {
      if (!item) return;
      const rect = item.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });
    if (closestIndex !== activeIndex) setActiveIndex(closestIndex);
  };

  const visibleItems = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const index = modulo(activeIndex + offset, packs.length);
    return { pack: packs[index], index, offset };
  });

  const filterPacks = useCallback(
    (query: string) =>
      packs
        .map((pack, index) => ({ pack, index }))
        .filter(({ pack }) => {
          const normalized = query.trim().toLowerCase();
          if (!normalized) return true;
          return (
            pack.name.toLowerCase().includes(normalized) ||
            pack.nameEn.toLowerCase().includes(normalized)
          );
        }),
    [packs]
  );

  const filteredPacks = useMemo(
    () => filterPacks(searchQuery),
    [filterPacks, searchQuery]
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const nextFiltered = filterPacks(value);
    if (
      nextFiltered.length &&
      !nextFiltered.some(({ index }) => index === activeIndex)
    ) {
      setActiveIndex(nextFiltered[0].index);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-[46px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      onWheel={(event) => event.stopPropagation()}
    >
      <div
        className="grid h-[760px] w-[1240px] grid-cols-[1fr_318px] gap-[24px] bg-[#170c0a] p-[28px] shadow-[0_0_0_1px_#6d421a]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative overflow-hidden bg-[#0f0807]">
          <div className="absolute left-[26px] top-[21px] z-20">
            <p className="text-[20px] leading-[24px] text-[#996633]">
              {floorIndex + 1}층 테마팩
            </p>
            <h2 className="mt-[4px] text-[42px] font-bold leading-[48px] text-[#ffd7ac]">
              {packs[activeIndex]?.name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="이전 테마팩"
            onClick={() => move(-1)}
            className="absolute left-[24px] top-1/2 z-30 flex h-[58px] w-[40px] -translate-y-1/2 items-center justify-center bg-[#3a2716] text-[38px] leading-none text-[#996633] hover:bg-[#996633] hover:text-[#170c0a]"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="다음 테마팩"
            onClick={() => move(1)}
            className="absolute right-[24px] top-1/2 z-30 flex h-[58px] w-[40px] -translate-y-1/2 items-center justify-center bg-[#3a2716] text-[38px] leading-none text-[#996633] hover:bg-[#996633] hover:text-[#170c0a]"
          >
            ›
          </button>
          <div
            className="absolute inset-x-0 bottom-[46px] top-[108px] overflow-hidden"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              const target = event.target as HTMLElement;
              const poster =
                target.closest<HTMLElement>("[data-theme-pack-index]");
              const pressIndex = poster
                ? Number(poster.dataset.themePackIndex)
                : null;
              startDrag(
                event.clientX,
                Number.isFinite(pressIndex) ? pressIndex : null
              );
            }}
            onPointerMove={(event) => {
              event.preventDefault();
              updateDrag(event.clientX);
            }}
            onPointerUp={(event) => {
              event.currentTarget.releasePointerCapture(event.pointerId);
              endDrag();
            }}
            onPointerCancel={endDrag}
            onDragStart={(event) => event.preventDefault()}
            onWheel={(event) => {
              event.stopPropagation();
            }}
          >
            <div
              ref={carouselRef}
              className="relative mx-auto h-full w-[760px] cursor-grab select-none [perspective:1100px] active:cursor-grabbing"
            >
              {visibleItems.map(({ pack, index, offset }) => {
                const isActive = offset === 0;
                const easedOffset = offset + dragOffset / 190;
                const distance = Math.abs(easedOffset);
                return (
                  <button
                    key={`${pack.id}-${index}-${offset}`}
                    type="button"
                    data-theme-pack-index={index}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                    }}
                    className={`absolute left-1/2 top-1/2 h-[520px] w-[286px] origin-center overflow-hidden bg-[#281910] shadow-[0_16px_36px_rgba(0,0,0,0.55)] ${
                      isDragging ? "" : "transition-all duration-300 ease-out"
                    }`}
                    style={{
                      transform: `translate(-50%, -50%) translateX(${easedOffset * 118}px) translateZ(${isActive ? 90 : -distance * 86}px) rotateY(${easedOffset * -18}deg) scale(${isActive ? 1 : 0.82 - distance * 0.05})`,
                      zIndex: 20 - Math.round(distance),
                      opacity: distance > 2 ? 0.28 : isActive ? 1 : 0.62,
                    }}
                  >
                    {pack.image && (
                      <Image
                        src={pack.image}
                        alt={pack.name}
                        fill
                        sizes="286px"
                        draggable={false}
                        className="pointer-events-none object-cover"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#170c0a] via-[#170c0a]/90 to-transparent px-[14px] pb-[18px] pt-[96px]">
                      <p className="text-[25px] font-bold leading-[30px] text-[#ffd7ac]">
                        {pack.name}
                      </p>
                      <p className="mt-[4px] text-[13px] leading-[16px] text-[#996633]">
                        {pack.nameEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="absolute bottom-[22px] left-0 right-0 z-20 text-center text-[16px] text-[#996633]">
            포스터를 클릭하면 중앙으로 이동하고, 선택 버튼을 누르면{" "}
            {floorIndex + 1}층에 적용됩니다.
          </div>
        </div>

        <div className="flex min-h-0 flex-col">
          <div className="flex h-[48px] items-center justify-between">
            <span className="text-[24px] font-bold text-[#6d421a]">
              테마팩 목록
            </span>
            <button
              type="button"
              onClick={onClose}
              className="text-[30px] leading-none text-[#996633]"
            >
              ×
            </button>
          </div>
          <input
            value={searchQuery}
            onChange={(event) => handleSearchChange(event.currentTarget.value)}
            placeholder="이름 검색"
            className="mt-[10px] h-[32px] w-full bg-[#281910] px-[10px] text-[15px] text-[#ffd7ac] outline-none shadow-[inset_0_0_0_1px_#6d421a] placeholder:text-[#6d421a]"
          />
          <div
            ref={listRef}
            onScroll={handleListScroll}
            className="mt-[10px] min-h-0 flex-1 overflow-y-auto pr-[8px] [scrollbar-color:#6d421a_#281910] [scrollbar-width:thin]"
          >
            <div className="space-y-[8px] pb-[260px]">
              {filteredPacks.map(({ pack, index }) => (
                <button
                  key={pack.id}
                  type="button"
                  ref={(node) => {
                    listItemRefs.current[index] = node;
                  }}
                  onClick={() => setActiveIndex(index)}
                  onDoubleClick={() => onSelect(pack)}
                  className={`grid w-full grid-cols-[44px_1fr] items-center gap-[10px] px-[8px] py-[8px] text-left ${
                    index === activeIndex
                      ? "bg-[#6d421a] text-[#ffd7ac]"
                      : "bg-[#281910] text-[#996633]"
                  }`}
                >
                  <span className="relative h-[64px] w-[40px] overflow-hidden bg-[#170c0a]">
                    {pack.image && (
                      <Image
                        src={pack.image}
                        alt=""
                        fill
                        sizes="40px"
                        draggable={false}
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[17px] font-bold leading-[21px]">
                      {pack.name}
                    </span>
                    <span className="mt-[2px] block truncate text-[12px] leading-[15px] opacity-75">
                      {pack.nameEn}
                    </span>
                  </span>
                </button>
              ))}
              {filteredPacks.length === 0 && (
                <div className="px-[10px] py-[18px] text-center text-[15px] text-[#6d421a]">
                  검색 결과가 없습니다.
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelect(packs[activeIndex])}
            className="mt-[16px] h-[46px] bg-[#996633] text-[20px] font-bold text-[#170c0a]"
          >
            선택
          </button>
        </div>
      </div>
    </div>
  );
}
