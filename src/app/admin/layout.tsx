import { notFound } from "next/navigation";
import { IS_ADMIN_ENABLED } from "@/lib/appEnv";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!IS_ADMIN_ENABLED) notFound();
  return children;
}
