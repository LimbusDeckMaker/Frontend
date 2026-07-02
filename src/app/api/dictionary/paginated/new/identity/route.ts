import { NextRequest, NextResponse } from "next/server";
import { fetchClient, ApiError } from "@/api/fetchClient";
import { CACHE_TIME } from "@/constants/cacheTime";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.toString();
    const path = query
      ? `/dictionary/paginated/new/identity?${query}`
      : `/dictionary/paginated/new/identity`;

    const data = await fetchClient.get<unknown>(path, {
      revalidate: CACHE_TIME.FILTER,
      tags: ["identity-paginated"],
    });

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: `Upstream error: ${error.status}` },
        { status: error.status ?? 500 }
      );
    }
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
