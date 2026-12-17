
import { NextResponse } from "next/server";
import { fetchAstroDashboard } from "../../../lib/astro";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat"));
  const lon = parseFloat(searchParams.get("lon"));
  const plats = searchParams.get("plats") || "Vald plats";

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json({ fel: ["Saknar koordinater"] }, { status: 400 });
  }

  const data = await fetchAstroDashboard(lat, lon, plats);
  return NextResponse.json(data);
}
