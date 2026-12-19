
"use client";

import { useState } from "react";

export default function PlacePicker({ hasPlaces, onSelectPlace }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState(null);

  const handleUseGps = () => {
    setGpsStatus("loading");
    if (!navigator.geolocation) {
      setGpsStatus("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let name = `GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
        // Ortnamn från koordinater. Open-Meteos geocoding har ingen
        // reverse-funktion, så den gamla adressen gav aldrig ett namn.
        // Nominatim först med hög zoom: den ger byn (Björna), medan
        // BigDataCloud ger kommunen (Örnsköldsvik).
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=14&accept-language=sv`
          );
          if (r.ok) {
            const j = await r.json();
            const a = j.address || {};
            const found =
              a.hamlet ||
              a.village ||
              a.suburb ||
              a.neighbourhood ||
              a.town ||
              a.city ||
              a.municipality ||
              a.county;
            if (found) name = found;
          }
        } catch {}
        if (name.startsWith("GPS (")) {
          try {
            const r = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=sv`
            );
            if (r.ok) {
              const j = await r.json();
              const found = j.locality || j.city || j.principalSubdivision;
              if (found) name = found;
            }
          } catch {}
        }
        setGpsStatus(null);
        onSelectPlace({ id: `gps_${Date.now()}`, name, lat, lon });
      },
      () => setGpsStatus("denied"),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const geoUrl = [
        "https:/",
        "geocoding-api" + ".open-meteo.com",
        "v1",
        `search?name=${encodeURIComponent(searchQuery.trim())}&count=6&language=sv&format=json`,
      ].join("/");
      const res = await fetch(geoUrl);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <section className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
      <h2 className="text-base font-bold text-white">
        {!hasPlaces ? "Välj din plats för att börja" : "Lägg till en ny plats"}
      </h2>
      <p className="text-xs text-slate-400">
        Första platsen sparas som favorit (★) i din mobil. Inga konton krävs.
      </p>

      <button
        onClick={handleUseGps}
        disabled={gpsStatus === "loading"}
        className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        <span>📍</span>
        <span>{gpsStatus === "loading" ? "Hämtar GPS-position..." : "Använd min GPS-position"}</span>
      </button>

      {gpsStatus === "denied" && (
        <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-700/50 text-amber-200 text-xs space-y-2">
          <p>GPS-åtkomst nekades eller kunde inte hämtas. Sök din ort nedan eller ge platstillstånd.</p>
          <button onClick={handleUseGps} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold">
            Försök igen
          </button>
        </div>
      )}

      <div className="text-center text-xs text-slate-500">eller sök ort</div>

      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="T.ex. Björna, Örnsköldsvik, Abisko..."
          className="flex-1 px-3.5 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          onClick={handleSearch}
          disabled={searching}
          className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold"
        >
          {searching ? "..." : "Sök"}
        </button>
      </div>

      {searchResults.length > 0 && (
        <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 overflow-hidden">
          {searchResults.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onSelectPlace({
                  id: `place_${item.id || Date.now()}`,
                  name: item.name,
                  lat: Number(item.latitude.toFixed(4)),
                  lon: Number(item.longitude.toFixed(4)),
                });
                setSearchQuery("");
                setSearchResults([]);
              }}
              className="w-full text-left px-4 py-3 bg-slate-950 hover:bg-slate-800/80 flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-semibold text-white">{item.name}</div>
                <div className="text-xs text-slate-400">
                  {[item.admin1, item.country].filter(Boolean).join(", ")}
                </div>
              </div>
              <span className="text-xs text-emerald-400 font-semibold">+ Välj</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
