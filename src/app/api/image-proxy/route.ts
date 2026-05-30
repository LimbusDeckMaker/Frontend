import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set([
  "encrypted-tbn0.gstatic.com",
  "limbus-image-bucket.s3.amazonaws.com",
  "limbus-image-bucket.s3.ap-northeast-2.amazonaws.com",
  "dvc5zchnvfexa.cloudfront.net",
  "image.baslimbus.info",
]);

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url");

  if (!rawUrl) {
    return NextResponse.json({ message: "Missing image URL" }, { status: 400 });
  }

  let imageUrl: URL;

  try {
    imageUrl = new URL(rawUrl);
  } catch {
    return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });
  }

  if (
    !["https:", "http:"].includes(imageUrl.protocol) ||
    !ALLOWED_HOSTS.has(imageUrl.hostname)
  ) {
    return NextResponse.json(
      { message: "Unsupported image host" },
      { status: 400 }
    );
  }

  const response = await fetch(imageUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0",
    },
  });

  if (!response.ok) {
    return NextResponse.json(
      { message: "Failed to fetch image" },
      { status: response.status }
    );
  }

  const contentType = response.headers.get("content-type") ?? "image/webp";
  const body = await response.arrayBuffer();

  return new NextResponse(body, {
    headers: {
      "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
      "Content-Type": contentType,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
