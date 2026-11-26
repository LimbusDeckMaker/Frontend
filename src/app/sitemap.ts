import type { MetadataRoute } from "next";
import { API_BASE_URL } from "@/api/apiBaseUrl";

const BASE_URL = "https://baslimbus.info";
const REVALIDATE_SECONDS = 86400;

export const revalidate = 86400;

const STATIC_ROUTES: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/identity", changeFrequency: "daily", priority: 0.9 },
  { path: "/ego", changeFrequency: "daily", priority: 0.9 },
  { path: "/tier", changeFrequency: "weekly", priority: 0.8 },
  { path: "/keyword", changeFrequency: "weekly", priority: 0.7 },
  { path: "/building", changeFrequency: "weekly", priority: 0.6 },
  { path: "/deck", changeFrequency: "weekly", priority: 0.6 },
  { path: "/passive", changeFrequency: "weekly", priority: 0.6 },
];

type ListItem = { id: number };

async function fetchIdList(endpoint: string): Promise<number[]> {
  const apiBase = API_BASE_URL;
  if (!apiBase) return [];
  try {
    const res = await fetch(`${apiBase}${endpoint}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list: ListItem[] = Array.isArray(data) ? data : (data.list ?? []);
    return list
      .map((item) => item?.id)
      .filter((id): id is number => typeof id === "number");
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [identityIds, egoIds] = await Promise.all([
    fetchIdList("/dictionary/identity"),
    fetchIdList("/dictionary/ego"),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => ({
      url: `${BASE_URL}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    })
  );

  const identityEntries: MetadataRoute.Sitemap = identityIds.map((id) => ({
    url: `${BASE_URL}/identity/${id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const egoEntries: MetadataRoute.Sitemap = egoIds.map((id) => ({
    url: `${BASE_URL}/ego/${id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...identityEntries, ...egoEntries];
}
