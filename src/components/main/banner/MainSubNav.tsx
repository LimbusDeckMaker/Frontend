import type { ReactNode } from "react";
import { MAIN_MENU } from "@/constants/mainMenu";
import { SCALE_STYLE } from "@/components/main/banner/BannerSection";
import SubNavTrackedLink from "@/components/main/banner/SubNavTrackedLink";
import type { MenuName } from "@/lib/analytics";

interface SubNavIcon {
  /** 시안 좌표계 그대로의 viewBox */
  viewBox: string;
  /** 시안 기준 높이(px) — `--u`를 곱해 렌더 */
  height: number;
  /** floating 시안에서 축소된 아이콘 높이(px). 없으면 `height` */
  floatingHeight?: number;
  paths: ReactNode;
}

/** 시안 어두운 색 #070402 — 아이콘 fill/외곽선, 안쪽 알약·라벨 패널 배경(`bg-[#070402]`) */
const DARK_FILL = "#070402";

const PERSON_ICON: SubNavIcon = {
  viewBox: "1724 357 41 52",
  height: 52,
  paths: (
    <>
      <path d="M1756.2 369.404C1756.2 375.701 1751.16 380.807 1744.93 380.807C1738.71 380.807 1733.67 375.701 1733.67 369.404C1733.67 363.106 1738.71 358 1744.93 358C1751.16 358 1756.2 363.106 1756.2 369.404Z" />
      <path d="M1725 404.93C1725 394.029 1733.73 385.193 1744.5 385.193C1755.27 385.193 1764 394.029 1764 404.93V408H1725V404.93Z" />
    </>
  ),
};

const RING_ICON: SubNavIcon = {
  viewBox: "1718 437 53 52",
  height: 52,
  floatingHeight: 46,
  paths: (
    <>
      <path d="M1744.5 446.772C1745.09 446.772 1745.67 446.802 1746.24 446.861C1749.96 451.741 1757.31 460.48 1760.99 461.579C1761.02 461.953 1761.04 462.331 1761.05 462.712C1760.77 462.616 1760.47 462.561 1760.16 462.561C1758.68 462.561 1757.47 463.74 1757.47 465.193C1757.47 466.646 1758.68 467.825 1760.16 467.825C1760.21 467.825 1760.26 467.822 1760.31 467.819C1758.22 474.428 1751.93 479.228 1744.5 479.228C1735.36 479.228 1727.95 471.963 1727.95 463C1727.95 454.037 1735.36 446.772 1744.5 446.772Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1744.5 438C1758.58 438 1770 449.193 1770 463C1770 476.807 1758.58 488 1744.5 488C1730.42 488 1719 476.807 1719 463C1719 449.193 1730.42 438 1744.5 438ZM1744.95 483.614C1743.96 483.614 1743.16 484.4 1743.16 485.368C1743.16 486.337 1743.96 487.123 1744.95 487.123C1745.94 487.123 1746.74 486.337 1746.74 485.368C1746.74 484.4 1745.94 483.614 1744.95 483.614ZM1744.5 444.14C1733.88 444.14 1725.26 452.584 1725.26 463C1725.26 473.416 1733.88 481.86 1744.5 481.86C1755.12 481.86 1763.74 473.416 1763.74 463C1763.74 452.584 1755.12 444.14 1744.5 444.14ZM1728.84 477.474C1727.85 477.474 1727.05 478.259 1727.05 479.228C1727.05 480.197 1727.85 480.982 1728.84 480.982C1729.83 480.982 1730.63 480.197 1730.63 479.228C1730.63 478.259 1729.83 477.474 1728.84 477.474ZM1760.16 477.474C1759.17 477.474 1758.37 478.259 1758.37 479.228C1758.37 480.197 1759.17 480.982 1760.16 480.982C1761.15 480.982 1761.95 480.197 1761.95 479.228C1761.95 478.259 1761.15 477.474 1760.16 477.474ZM1721.68 460.807C1720.7 460.807 1719.89 461.592 1719.89 462.561C1719.89 463.53 1720.7 464.316 1721.68 464.316C1722.67 464.316 1723.47 463.53 1723.47 462.561C1723.47 461.592 1722.67 460.807 1721.68 460.807ZM1767.32 460.807C1766.33 460.807 1765.53 461.592 1765.53 462.561C1765.53 463.53 1766.33 464.316 1767.32 464.316C1768.3 464.316 1769.11 463.53 1769.11 462.561C1769.11 461.592 1768.3 460.807 1767.32 460.807ZM1728.84 445.018C1727.85 445.018 1727.05 445.803 1727.05 446.772C1727.05 447.741 1727.85 448.526 1728.84 448.526C1729.83 448.526 1730.63 447.741 1730.63 446.772C1730.63 445.803 1729.83 445.018 1728.84 445.018ZM1760.16 445.018C1759.17 445.018 1758.37 445.803 1758.37 446.772C1758.37 447.741 1759.17 448.526 1760.16 448.526C1761.15 448.526 1761.95 447.741 1761.95 446.772C1761.95 445.803 1761.15 445.018 1760.16 445.018ZM1744.95 438.877C1743.96 438.877 1743.16 439.663 1743.16 440.632C1743.16 441.6 1743.96 442.386 1744.95 442.386C1745.94 442.386 1746.74 441.6 1746.74 440.632C1746.74 439.663 1745.94 438.877 1744.95 438.877Z"
      />
    </>
  ),
};

const CARDS_ICON: SubNavIcon = {
  viewBox: "1724 517 41 52",
  height: 52,
  paths: (
    <>
      <path d="M1725 521.061C1725 519.371 1726.34 518 1728 518H1754C1755.66 518 1757 519.371 1757 521.061V557.796C1757 559.487 1755.66 560.857 1754 560.857H1728C1726.34 560.857 1725 559.487 1725 557.796V521.061Z" />
      <path d="M1761 525.143C1762.66 525.143 1764 526.513 1764 528.204V564.939C1764 566.629 1762.66 568 1761 568H1735C1733.34 568 1732 566.629 1732 564.939V562.898H1756C1757.66 562.898 1759 561.527 1759 559.837V525.143H1761Z" />
    </>
  ),
};

const ROSE_ICON: SubNavIcon = {
  viewBox: "1718 597 52 47",
  height: 47,
  floatingHeight: 43,
  paths: (
    <>
      <path d="M1765.6 610.276C1764.83 607.428 1760.49 604.005 1758.41 602.649C1766.46 615.666 1764 622.31 1761.77 624.005C1763.68 621.42 1762.88 617.843 1762.25 616.378C1758.03 619.632 1756.65 625.191 1756.49 627.564C1766.08 627.564 1769.43 617.395 1768.96 615.869C1768.48 614.344 1766.56 613.835 1765.6 610.276Z" />
      <path d="M1751.7 623.496L1756.49 620.954C1755.06 632.14 1747.87 630.106 1746.91 629.089C1746.14 628.276 1749.78 625.022 1751.7 623.496Z" />
      <path d="M1739.24 635.191C1740.77 633.564 1744.67 629.089 1746.43 627.056C1740.68 629.903 1737.32 628.92 1736.36 628.072C1735.98 629.293 1733.65 629.598 1732.53 629.598C1731 630.005 1733.49 632.479 1734.93 633.666C1739.24 634.683 1737.32 637.225 1739.24 635.191Z" />
      <path d="M1724.86 628.072C1722.94 625.632 1725.34 618.242 1726.78 614.852C1725.25 614.852 1723.58 616.208 1722.94 616.886C1716.81 625.022 1721.67 627.733 1724.86 628.072Z" />
      <path d="M1726.3 612.31C1726.09 609.869 1728.13 606.886 1729.18 605.7C1719.59 608.547 1719.43 615.361 1720.55 618.411C1720.93 616.784 1724.54 613.666 1726.3 612.31Z" />
      <path d="M1748.35 609.259C1747.2 607.632 1744.03 608.581 1742.6 609.259C1746.43 606.005 1749.63 607.903 1750.74 609.259V605.699C1750.36 604.479 1749.31 604.513 1748.83 604.683C1749.59 603.869 1751.06 603.666 1751.7 603.666L1752.66 612.31C1746.53 619.632 1743.39 620.784 1742.6 620.445C1739.14 625.327 1736.36 624.852 1735.41 624.005C1734.45 624.683 1733.97 626.344 1739.72 627.564C1745.47 628.784 1752.34 620.615 1755.06 616.377C1755.06 618.004 1754.1 620.445 1753.62 621.462C1755.06 620.445 1758.41 617.598 1760.33 614.344C1762.73 610.276 1756.97 603.157 1756.49 601.632C1756.11 600.411 1752.5 599.767 1750.74 599.598C1749.21 599.191 1746.59 602.818 1745.47 604.683C1743.94 604.276 1740.36 606.208 1738.76 607.225C1734.54 608.852 1733.81 617.733 1733.97 621.971C1738.19 623.191 1740.52 621.462 1741.16 620.445C1740.01 620.445 1738.44 619.428 1737.8 618.92L1735.41 619.428C1736.2 619.089 1737.8 618.208 1737.8 617.394C1737.8 616.581 1738.44 615.022 1738.76 614.344L1736.36 613.327H1739.24C1741.54 610.886 1745.31 611.293 1746.91 611.801C1746.53 614.404 1741.64 617.293 1739.24 618.411C1744.51 621.971 1748.35 614.852 1750.26 612.818C1752.18 610.784 1749.78 611.293 1748.35 609.259Z" />
      <path d="M1745.95 601.123C1744.8 601.123 1742.91 600.445 1742.12 600.106C1744.8 597.259 1747.39 597.903 1748.35 598.581C1748.03 599.428 1747.1 601.123 1745.95 601.123Z" />
      <path d="M1727.27 612.763C1727.27 612.782 1727.26 612.8 1727.26 612.818C1727.26 612.8 1727.26 612.782 1727.27 612.763C1728.08 608.848 1730.83 601.227 1735.41 601.632C1738.44 601.462 1744.61 601.428 1744.99 602.649L1743.07 603.666C1740.84 603.835 1735.6 605.903 1732.53 612.818H1733.97C1732.85 616.547 1730.8 624.208 1731.57 625.021C1732.34 625.835 1734.13 627.055 1734.93 627.564L1728.7 629.598C1726.69 628.411 1723.89 623.598 1728.7 613.835L1730.13 611.801C1729.22 611.963 1727.43 612.372 1727.27 612.763Z" />
      <path d="M1757.93 631.632L1758.89 628.581C1756.97 630.106 1754.58 628.581 1754.1 630.106C1753.71 631.327 1751.06 631.971 1749.78 632.14C1748.63 632.547 1745.47 632.31 1744.03 632.14L1740.68 636.208L1745.47 637.225C1750.07 639.666 1747.71 640.954 1745.95 641.293C1747.23 642.31 1749.88 643.937 1750.26 642.31C1750.65 640.683 1751.7 639.259 1752.18 638.75L1748.83 636.208C1749.59 632.954 1755.22 631.801 1757.93 631.632Z" />
    </>
  ),
};

const BOOK_ICON: SubNavIcon = {
  viewBox: "1723 703 45 43",
  height: 43,
  paths: (
    <>
      <path d="M1745.5 710.5C1747.83 708.638 1755.8 705 1767 705V736.401H1751C1749 736.401 1745.5 741.759 1745.5 746C1745.5 743 1742.4 736.5 1740 736.5L1724 736.401V705C1730 705.538 1742.3 707.323 1745.5 710.5Z" />
      {/* 책등 — 외곽선 위에 1px 선 */}
      <path d="M1745.5 710L1745.5 746" strokeWidth={1} />
    </>
  ),
};

/** 메뉴 link → 아이콘 */
const ICON_BY_LINK: Record<string, SubNavIcon> = {
  "/identity": PERSON_ICON,
  "/ego": RING_ICON,
  "/deck": CARDS_ICON,
  "/extraction": ROSE_ICON,
};

/** GA main_menu_click의 menu_name */
const MENU_NAME_BY_LINK: Record<string, MenuName> = {
  "/identity": "identity",
  "/ego": "ego",
  "/deck": "deck",
  "/extraction": "extraction",
};

const PILL_MENUS = MAIN_MENU.filter((menu) => menu.isNew);
const LIMBOOKS_MENU = MAIN_MENU.find((menu) => menu.isLimBooks);

type SubNavVariant = "floating" | "inline";

/**
 * floating hover 라벨 패널 (시안 px). 패널 오른쪽 끝 = 아이콘 중심 + `rightFromCenter`.
 * 라벨은 패널 왼쪽 `LABEL_AREA` 폭(= 안쪽 알약 왼쪽 끝까지) 안에서 가운데 정렬
 */
interface LabelPanel {
  width: number;
  rightFromCenter: number;
}

const PILL_PANEL: LabelPanel = { width: 227, rightFromCenter: 28 };
const LIMBOOKS_PANEL: LabelPanel = { width: 237, rightFromCenter: 37.5 };
const LABEL_AREA = 169;

/** 패널이 아이콘 뒤에서 왼쪽으로 펼쳐짐 — 왼쪽 inset 100% → 0 (둥근 끝 유지). hover/키보드 focus 공통 */
const PANEL_CLASS =
  "absolute top-1/2 flex h-[calc(var(--u)*57)] -translate-y-1/2 items-center rounded-full bg-[#070402] transition-[clip-path] duration-300 ease-out [clip-path:inset(0_0_0_100%_round_calc(var(--u)*28.5))] group-hover:[clip-path:inset(0_round_calc(var(--u)*28.5))] group-focus-visible:[clip-path:inset(0_round_calc(var(--u)*28.5))]";

const PANEL_LABEL_CLASS =
  "translate-x-[calc(var(--u)*24)] whitespace-nowrap text-center font-pretendard-medium text-[calc(var(--u)*24)] leading-none opacity-0 transition duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100";

/**
 * - floating(md 이상): 배너 우측 세로 메뉴. 스크롤해도 화면에 고정(fixed) — 배너 hero는 스크롤하면 콘텐츠에 덮이므로 배너 밖에서 렌더.
 *   프레임(`frame`)이 배너와 같은 폭·가운데 정렬·`--u`(배너 폭 / 1920)를 직접 계산하고, top = header 아래 + 배너 높이 × 20.74%
 *   배너 높이(md 이상) = 100svh − header(BannerSection과 일치해야 함)
 *   알약 70×358(바깥 반투명 링 + 4px 안쪽 어두운 알약), 아이콘 간격 77. hover 시 라벨 패널이 왼쪽으로 슬라이드
 * - inline(모바일): 리뷰 위 가로 메뉴 — 시안(390px, 콘텐츠 폭 350) 기준 `--u`를 직접 정의.
 *   알약 278×55 안에 아이콘 34, 오른쪽 끝에 림북 아이콘. 아이콘은 시안 높이(52 기준)를 34로 축소(`--icon-u`).
 */
const VARIANT_CLASS: Record<
  SubNavVariant,
  {
    frame?: string;
    nav: string;
    pill: string;
    innerPill?: string;
    item: string;
    limbooks: string;
    link: string;
  }
> = {
  floating: {
    frame:
      "pointer-events-none fixed left-1/2 top-[calc(var(--main-header-h)+(100svh-var(--main-header-h))*0.2074)] z-20 hidden w-[calc(var(--banner-scale)*var(--banner-frame))] -translate-x-1/2 md:block [--u:max(calc(var(--banner-scale)*var(--banner-frame)/1920),0.45px)]",
    nav: "pointer-events-auto absolute right-[calc(var(--u)*170)] top-0 flex flex-col items-center",
    pill: "relative flex w-[calc(var(--u)*70)] flex-col pb-[calc(var(--u)*27.5)] pt-[calc(var(--u)*22.5)]",
    innerPill:
      "absolute inset-[calc(var(--u)*4)] rounded-full border border-primary-100 bg-[#070402]",
    item: "relative flex h-[calc(var(--u)*77)] items-center justify-center",
    limbooks: "mt-[calc(var(--u)*23)]",
    link: "group relative flex items-center justify-center text-primary-100 outline-none",
  },
  inline: {
    nav: "flex items-center [--icon-u:calc(var(--u)*34/52)] [--u:calc(100cqw/350)] [container-type:inline-size] md:hidden",
    pill: "flex h-[calc(var(--u)*55)] flex-1 items-center justify-between px-[calc(var(--u)*20.5)]",
    item: "flex w-[calc(var(--u)*34)] justify-center",
    limbooks:
      "ml-[calc(var(--u)*37.5)] flex w-[calc(var(--u)*34)] justify-center",
    link: "flex items-center justify-center text-primary-100 transition-colors duration-200 hover:text-white",
  },
};

interface SubNavLinkProps {
  name: string;
  /** floating hover 라벨 */
  label: string;
  link: string;
  icon: SubNavIcon;
  panel: LabelPanel;
  variant: SubNavVariant;
  menuName: MenuName;
}

/**
 * 아이콘 외곽선 = stroke 2px를 fill 아래에 그림(paint-order) → 바깥쪽 1px.
 * - floating: 크림색 fill + 어두운 외곽선(림북 책등 포함), hover 시 라벨 패널
 * - inline: 어두운 fill + 크림색 외곽선
 * 아이콘 크기는 `--icon-u`(없으면 `--u`) 기준
 */
const SubNavLink = ({
  name,
  label,
  link,
  icon,
  panel,
  variant,
  menuName,
}: SubNavLinkProps) => {
  const isFloating = variant === "floating";
  const height = (isFloating && icon.floatingHeight) || icon.height;
  return (
    <SubNavTrackedLink
      menuName={menuName}
      href={link}
      aria-label={name}
      title={isFloating ? undefined : name}
      className={VARIANT_CLASS[variant].link}
    >
      {isFloating && (
        <span
          aria-hidden="true"
          className={PANEL_CLASS}
          style={{
            width: `calc(var(--u) * ${panel.width})`,
            right: `calc(50% - var(--u) * ${panel.rightFromCenter})`,
          }}
        >
          <span
            className={PANEL_LABEL_CLASS}
            style={{ width: `calc(var(--u) * ${LABEL_AREA})` }}
          >
            {label}
          </span>
        </span>
      )}
      <svg
        viewBox={icon.viewBox}
        fill={isFloating ? "currentColor" : DARK_FILL}
        stroke={isFloating ? DARK_FILL : "currentColor"}
        strokeWidth={2}
        paintOrder="stroke"
        aria-hidden="true"
        focusable="false"
        className="relative w-auto"
        style={{ height: `calc(var(--icon-u, var(--u)) * ${height})` }}
      >
        {icon.paths}
      </svg>
    </SubNavTrackedLink>
  );
};

interface MainSubNavProps {
  variant?: SubNavVariant;
}

/** 메인 메뉴 — 메뉴 카드(MAIN_MENU)와 동일 링크. 배치는 VARIANT_CLASS 참고 */
const MainSubNav = ({ variant = "floating" }: MainSubNavProps) => {
  const classes = VARIANT_CLASS[variant];
  const nav = (
    <nav aria-label="주요 메뉴" className={classes.nav}>
      <div
        className={`rounded-full border border-primary-100/70 bg-primary-200/30 ${classes.pill}`}
      >
        {classes.innerPill && (
          <div aria-hidden="true" className={classes.innerPill} />
        )}
        {PILL_MENUS.map((menu) => {
          const icon = ICON_BY_LINK[menu.link];
          const menuName = MENU_NAME_BY_LINK[menu.link];
          if (!icon || !menuName) return null;
          return (
            <div key={menu.link} className={classes.item}>
              <SubNavLink
                name={menu.name}
                label={menu.shortName ?? menu.name}
                link={menu.link}
                icon={icon}
                panel={PILL_PANEL}
                variant={variant}
                menuName={menuName}
              />
            </div>
          );
        })}
      </div>
      {LIMBOOKS_MENU && (
        <div className={classes.limbooks}>
          <SubNavLink
            name={LIMBOOKS_MENU.name}
            label={LIMBOOKS_MENU.shortName ?? LIMBOOKS_MENU.name}
            link={LIMBOOKS_MENU.link}
            icon={BOOK_ICON}
            panel={LIMBOOKS_PANEL}
            variant={variant}
            menuName="limbooks"
          />
        </div>
      )}
    </nav>
  );

  if (!classes.frame) return nav;
  return (
    <div className={classes.frame} style={SCALE_STYLE}>
      {nav}
    </div>
  );
};

export default MainSubNav;
