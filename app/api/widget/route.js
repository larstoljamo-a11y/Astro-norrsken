import { NextResponse } from "next/server";
import { fetchAstroDashboard } from "../../../lib/astro";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat"));
  const lon = parseFloat(searchParams.get("lon"));
  const plats = searchParams.get("plats") || "Vald plats";

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json(
      { fel: "Ange lat och lon, t.ex. /api/widget?lat=63.55&lon=18.58&plats=Bjorna" },
      { status: 400 }
    );
  }

  const data = await fetchAstroDashboard(lat, lon, plats);

  return NextResponse.json({
    plats: data.plats,
    kp: data.kp,
    kp_ikvall_max: data.kp_ikvall_max,
    moln_procent: data.moln_procent,
    moln_morker_snitt_procent: data.moln_morker_snitt_procent,
    manfas: data.manfas,
    mane_upplyst_procent: data.mane_upplyst_procent,
    soluppgang: data.soluppgang,
    bla_timmen_nasta: data.bla_timmen_nasta,
    astronomiskt_morker_fran: data.astronomiskt_morker_fran,
    astronomiskt_morker_till: data.astronomiskt_morker_till,
    poang: data.poang,
    widget_rad: data.widget_rad,
    widget_kort: data.widget_kort,
    uppdaterad: data.uppdaterad,
  });
}
