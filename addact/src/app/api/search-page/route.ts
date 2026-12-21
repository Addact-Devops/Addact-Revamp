import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const strapiUrl =
    process.env.NEXT_PUBLIC_STRAPI_URL ||
    process.env.STRAPI_URL ||
    "http://localhost:1337";

  try {
    const res = await fetch(`${strapiUrl}/api/search-page`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ data: null }, { status: res.status });
    }
    const json = await res.json();
    return NextResponse.json(json);
  } catch {
    return NextResponse.json({ data: null }, { status: 500 });
  }
}
