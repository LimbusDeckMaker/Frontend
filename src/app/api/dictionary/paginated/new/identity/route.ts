import { NextRequest, NextResponse } from "next/server";

const CACHE_TIME = 60 * 60; // 1시간

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.toString();

    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    const upstreamUrl = query
      ? `${baseUrl}/dictionary/paginated/new/identity?${query}`
      : `${baseUrl}/dictionary/paginated/new/identity`;

    const upstreamResponse = await fetch(upstreamUrl, {
      next: {
        revalidate: CACHE_TIME,
        tags: ["identity-paginated"],
      },
    });

    if (!upstreamResponse.ok) {
      return NextResponse.json(
        { message: `Upstream error: ${upstreamResponse.status}` },
        { status: upstreamResponse.status }
      );
    }

    const data = await upstreamResponse.json();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
