"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * shadcn sonner 래퍼.
 * 프로젝트 primary 팔레트로 디자인을 통일한다.
 * (next-themes 미사용 → theme/색상을 직접 지정)
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      duration={2000}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast font-sans !bg-primary-400 !text-primary-100 !border !border-primary-300 !rounded-lg !shadow-lg",
          title: "!text-primary-100 !font-bold",
          description: "!text-primary-200",
          actionButton: "!bg-primary-300 !text-primary-100",
          cancelButton: "!bg-primary-450 !text-primary-200",
          info: "!border-l-4 !border-l-primary-200",
        },
      }}
      style={
        {
          "--normal-bg": "#3A2716", // primary-400
          "--normal-text": "#FFD7AC", // primary-100
          "--normal-border": "#6D421A", // primary-300
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
