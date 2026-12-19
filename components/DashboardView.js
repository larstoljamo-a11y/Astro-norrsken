
"use client";

import { useState } from "react";

export default function DashboardView({ activePlace, astroData, loadingData, onRefresh }) {
  const [copiedType, setCopiedType] = useState(null);
  const [showKpForecast, setShowKpForecast] = useState(false);

  const copyText = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  if (loadingData && !astroData) {
    return (
      <div className="p-8 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-sm">
        Hämtar rymdväder och molnprognos för {activePlace.name}...
      </div>
    );
  }

  if (!astroData) return null;

  const scoreColor =
    astroData.poang >= 70
      ? "text-6xl font-extrabold text-emerald-400"
      : astroData.poang >= 45
      ? "text-6xl font-extrabold text-amber-300"
      : "text-6xl font-extrabold text-slate-300";

   const sw = astroData.solvind || {};
  const bzColor =
    typeof sw.bz === "number" && sw.bz < 0
      ? "text-sm font-bold mt-0.5 text-emerald-400"
      : "text-sm font-bold mt-0.5 text-white";


  return (
    <div className="space-y-4">
      {astroData.fel && astroData.fel.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-700/50 text-amber-200 text-xs space-y-1">
          {astroData.fel.map((err, i) => (
            <div key={i}>⚠️ {err}</div>
          ))}
        </div>
      )}

      <section className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/60 border border-slate-800 text-center space-y-2">
        <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
          Nattens fotopoäng • {activePlace.name}
        </div>
        <div className="flex items-baseline justify-center gap-1">
          <span className={scoreColor}>{astroData.poang}</span>
          <span className="text-lg text-slate-500 font-bold">/ 100</span>
        </div>
        <p className="text-sm font-medium text-slate-200">{astroData.omdome}</p>
      </section>

      <div className="grid grid-cols-2 gap-3">
              <div
          onClick={() => setShowKpForecast(!showKpForecast)}
          className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 space-y-1 cursor-pointer transition-colors"
        >

          <div className="text-xs text-slate-400">Kp-index nu</div>
          <div className="text-2xl font-bold text-white">
          {typeof astroData.kp === "number" ? astroData.kp.toFixed(1).replace(".", ",") : "—"}

          </div>
          <div className="text-xs text-emerald-400">
            Max ikväll:{" "}
            {typeof astroData.kp_ikvall_max === "number"
              ? astroData.kp_ikvall_max.toFixed(1).replace(".", ",")
              : "—"}
          <div className="text-[11px] text-slate-400 pt-1">
            {showKpForecast ? "▲ Dölj prognos" : "▼ Visa Kp-prognos"}
          </div>

          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="text-xs text-slate-400">Molnighet nu</div>
          <div className="text-2xl font-bold text-white">
            {astroData.moln_procent !== null ? `${astroData.moln_procent} %` : "—"}
          </div>
          <div className="text-xs text-slate-400">
            Snitt i mörker:{" "}
            {astroData.moln_morker_snitt_procent !== null
              ? `${astroData.moln_morker_snitt_procent} %`
              : "—"}
          </div>
        </div>
      </div>
      {showKpForecast && astroData.kp_prognos && astroData.kp_prognos.length > 0 && (
        <section className="p-4 rounded-2xl bg-slate-900 border border-emerald-800/50 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Kp-prognos & trend (NOAA)
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {astroData.kp_prognos.map((item, idx) => (
              <div
                key={idx}
                className="shrink-0 w-16 p-2 rounded-xl text-center bg-slate-950 border border-slate-800"
              >
                <div className="text-[11px] text-slate-400">{item.time}</div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    item.kp >= 5
                      ? "text-emerald-400"
                      : item.kp >= 3
                      ? "text-amber-300"
                      : "text-white"
                  }`}
                >
                  Kp {item.kp.toFixed(1).replace(".", ",")}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Solvind (NOAA Live)
        </div>
         <div className="grid grid-cols-3 gap-2 text-center pt-1">
        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
          <div className="text-[11px] text-slate-400">Hastighet</div>
          <div className="text-sm font-bold text-white mt-0.5">
            {typeof sw.speed === "number" ? `${sw.speed} km/s` : "—"}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
          <div className="text-[11px] text-slate-400">Täthet</div>
          <div className="text-sm font-bold text-white mt-0.5">
                  {typeof sw.density === "number" ? `${sw.density.toFixed(1).replace(".", ",")} p/cm³` : "—"}

          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
          <div className="text-[11px] text-slate-400">Bz (riktning)</div>
          <div className={bzColor}>
          {typeof sw.bz === "number" ? `${sw.bz.toFixed(1).replace(".", ",")} nT` : "—"}
            {sw.bzTrend && (
              <div className="text-[10px] text-slate-400 mt-0.5">
                {sw.bzTrend === "fallande"
                  ? "↘ På väg ner (bra)"
                  : sw.bzTrend === "stigande"
                  ? "↗ På väg upp"
                  : "→ Stabil"}
              </div>
            )}

          </div>
        </div>
      </div>
        <div className="pt-2 border-t border-slate-800/80 text-[11px] space-y-1">
          <div className="flex justify-between text-slate-400 font-semibold pb-0.5">
            <span>Bz-värde</span>
            <span>Ska du gå ut?</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="font-semibold text-white">Plus (+)</span>
            <span>Stanna inne</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="font-semibold text-white">0 till -4 nT</span>
            <span>Kika ut</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="font-semibold text-emerald-400">-5 till -9 nT</span>
            <span className="font-semibold text-emerald-400">Ja, ta chansen!</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span className="font-semibold text-emerald-300">-10 nT eller lägre</span>
            <span className="font-semibold text-emerald-300">Ut direkt med kameran!</span>
          </div>
        </div>

      </section>

      {astroData.moln_timmar && astroData.moln_timmar.length > 0 && (
        <section className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Moln timme för timme (mörker markerat)
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {astroData.moln_timmar.map((h, idx) => (
              <div
                key={idx}
                className={
                  h.isDark
                    ? "shrink-0 w-16 p-2.5 rounded-xl border text-center bg-slate-950 border-indigo-900/60"
                    : "shrink-0 w-16 p-2.5 rounded-xl border text-center bg-slate-950/40 border-slate-800/60 opacity-60"
                }
              >
                <div className="text-xs text-slate-400">{h.time}</div>
                <div className="text-sm font-bold text-white mt-1">{h.cloud}%</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {astroData.vader && astroData.vader.kallor.length > 0 && (
        <section className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Väder nu — fyra källor
          </div>
          <div className="space-y-1.5">
            {astroData.vader.kallor.map((k) => (
              <div
                key={k.namn}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs"
              >
                <span className="font-semibold text-white w-24">{k.namn}</span>
                <span className="text-slate-300">
                  ☁️ {typeof k.moln === "number" ? `${Math.round(k.moln)} %` : "—"}
                </span>
                <span className="text-slate-300">
                  {typeof k.temp === "number"
                    ? `${Math.round(k.temp)}°`
                    : "—"}
                </span>
                <span className="text-slate-300">
                  💨{" "}
                  {typeof k.vind === "number"
                    ? `${Math.round(k.vind)} m/s`
                    : "—"}
                </span>
                <span className="text-slate-300">
                  {typeof k.nederbord_procent === "number"
                    ? `🌧️ ${k.nederbord_procent} %`
                    : typeof k.nederbord_mm === "number" &&
                      k.nederbord_mm > 0
                    ? `🌧️ ${k.nederbord_mm} mm`
                    : "🌧️ 0"}
                </span>
              </div>
            ))}
          </div>
          {typeof astroData.vader.moln_spread === "number" &&
            astroData.vader.moln_spread >= 30 && (
              <p className="text-[11px] text-amber-300">
                Källorna spretar {Math.round(astroData.vader.moln_spread)}{" "}
                procentenheter om molnen — osäkert läge, lita inte blint på
                en siffra.
              </p>
            )}
          {astroData.moln_timmar && astroData.moln_timmar.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {astroData.moln_timmar.map((h, idx) => (
                <div
                  key={idx}
                  className="shrink-0 w-16 p-2.5 rounded-xl border text-center bg-slate-950 border-slate-800"
                >
                  <div className="text-xs text-slate-400">{h.time}</div>
                  <div className="text-sm font-bold text-white mt-1">
                    {typeof h.temp === "number"
                      ? `${Math.round(h.temp)}°`
                      : "—"}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    💨 {typeof h.vind === "number" ? Math.round(h.vind) : "—"}{" "}
                    m/s
                  </div>
                  <div className="text-[11px] text-sky-300">
                    🌧️{" "}
                    {typeof h.nederbord_procent === "number"
                      ? `${h.nederbord_procent} %`
                      : "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-[10px] text-slate-500">
            {astroData.vader.kalltext}
          </div>
        </section>
      )}

      <section className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{astroData.mane_ikon}</span>
          <div>
            <div className="text-sm font-bold text-white">{astroData.manfas}</div>
            <div className="text-xs text-slate-400">
              Upplyst till {astroData.mane_upplyst_procent} %
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-center">
          <div>
            <div className="text-[11px] text-slate-400">Astron. mörker</div>
            <div className="text-xs font-semibold text-white mt-0.5">
              {astroData.astronomiskt_morker_fran} – {astroData.astronomiskt_morker_till}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Nästa blå timme</div>
            <div className="text-xs font-semibold text-sky-300 mt-0.5">
              {astroData.bla_timmen_nasta}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Soluppgång</div>
            <div className="text-xs font-semibold text-amber-300 mt-0.5">
              {astroData.soluppgang || "—"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Solnedgång</div>
            <div className="text-xs font-semibold text-orange-300 mt-0.5">
              {astroData.solnedgang || "—"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Månuppgång</div>
            <div className="text-xs font-semibold text-indigo-300 mt-0.5">
              {astroData.manuppgang || "-"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Månnedgång</div>
            <div className="text-xs font-semibold text-purple-300 mt-0.5">
              {astroData.mannedgang || "-"}
            </div>
          </div>

        </div>

       
     
      </section>

      <section className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Widget-rad (kopierbar)
          </span>
          <button
            onClick={() => copyText(astroData.widget_rad, "rad")}
            className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 font-medium"
          >
            {copiedType === "rad" ? "Kopierad ✓" : "Kopiera rad"}
          </button>
        </div>
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono break-words">
          {astroData.widget_rad}
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-400">KWGT JSON-länk för denna plats</span>
          <button
            onClick={() =>
              copyText(
                `$wg("${window.location.origin}/api/widget?lat=${activePlace.lat}&lon=${activePlace.lon}&plats=${encodeURIComponent(activePlace.name)}", json, .widget_kort)$`,

                "url"
              )
            }
            className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-medium"
          >
            {copiedType === "url" ? "Länk kopierad ✓" : "Kopiera KWGT-URL"}
          </button>
        </div>
      </section>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
        <span>
          Hämtad:{" "}
          {astroData.uppdaterad
            ? new Date(astroData.uppdaterad).toLocaleTimeString("sv-SE", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—"}
        </span>
        <button
          onClick={onRefresh}
          disabled={loadingData}
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white font-medium"
        >
          {loadingData ? "Uppdaterar..." : "↻ Uppdatera nu"}
        </button>
      </div>
    </div>
  );
}
