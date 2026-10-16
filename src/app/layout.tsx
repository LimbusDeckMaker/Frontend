import Layout from "@/ui/layout/Layout";
import type { Metadata, Viewport } from "next";
import Header from "@/components/main/layout_components/Header";
import Footer from "@/components/main/layout_components/Footer";
import QueryProvider from "@/providers/QueryProvider";
import AuthSessionProvider from "@/providers/AuthSessionProvider";

import { Toaster } from "@/ui/Sonner";
import "./globals.css";
import { GoogleAdSense } from "@/components/main/GoogleAdSense";
import { GoogleAnalytics } from "@/components/main/GoogleAnalytics";
import { SITE_URL, SITE_NAME } from "@/constants/siteConfig";

export const metadata: Metadata = {
  title: "림버스 컴퍼니 정보 사이트 - 단빵숲",
  description: "최신 티어표 · 인격 · 에고 · 도감 · 필터링",
  keywords: ["림버스 컴퍼니", "인격", "에고", "도감", "필터링"],
  authors: [{ name: SITE_NAME }],
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "림버스 컴퍼니 정보 사이트 단빵숲",
    description: "최신 티어표 · 인격 · 에고 · 도감 · 필터링",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: "/logo.webp",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "림버스 컴퍼니 정보 사이트 단빵숲",
    description: "최신 티어표 · 인격 · 에고 · 도감 · 필터링",
    images: "/logo.webp",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
  },
  verification: {
    other: {
      "naver-site-verification": [
        "dc7096e8902186b63c161c36249b62c3768f75f8",
        "7b3cd3678a44f4544fe00c8528369f8068301d64",
      ],
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3A2716",
};

/**
 * 헤더, 푸터 등을 포함한 메인 레이아웃
 * 가로 여백: px-4 md:px-10
 */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
      </head>
      <body className={` bg-primary-450 overflow-x-clip`}>
        <AuthSessionProvider>
          <Header />

          <Layout>
            <QueryProvider>{children}</QueryProvider>
          </Layout>
          <Footer />
          <Toaster />
        </AuthSessionProvider>
      </body>
      <GoogleAdSense />
      <GoogleAnalytics />
    </html >
  );
}
