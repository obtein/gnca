import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const apiUrl = process.env.PIPELINE_API_URL;
  if (!apiUrl) {
    return NextResponse.json({ active: false, steps: [] });
  }
  try {
    const res = await fetch(`${apiUrl}/api/pipeline/progress`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ active: false, steps: [] });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ active: false, steps: [] });
  }
}
