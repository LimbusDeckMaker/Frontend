"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackEvent, type MenuName } from "@/lib/analytics";

type SubNavTrackedLinkProps = ComponentProps<typeof Link> & { menuName: MenuName };

/** MainSubNav(서버 컴포넌트)의 링크 — 누른 메뉴를 GA에 보낸다 */
const SubNavTrackedLink = ({ menuName, ...linkProps }: SubNavTrackedLinkProps) => (
  <Link {...linkProps} onClick={() => trackEvent("main_menu_click", { menu_name: menuName })} />
);

export default SubNavTrackedLink;
