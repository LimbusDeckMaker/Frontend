import { GA_MEASUREMENT_ID, SITE_URL } from "@/constants/siteConfig";
import { buildGaBootstrapScript } from "@/lib/analytics";

const BOOTSTRAP_SCRIPT = buildGaBootstrapScript(GA_MEASUREMENT_ID, new URL(SITE_URL).hostname);

/** <head>에 둔다. next/script(afterInteractive)는 첫 렌더 직후의 이벤트보다 늦을 수 있다 */
export const GoogleAnalytics = () => {
  if (process.env.NODE_ENV !== "production") {
    return null;
  }
  return <script id="google-analytics" dangerouslySetInnerHTML={{ __html: BOOTSTRAP_SCRIPT }} />;
};
