"use client";

import { useState } from "react";

const PHONES = {
  s25: { label: "Samsung S25 / Galaxy", mode: "Samsung S25 • Expert RAW / Pro-läge", focus: "Manuell 0.8 (Oändligt)" },
  iphone: { label: "iPhone", mode: "iPhone • Nattläge / ProRAW", focus: "Oändligt (tryck & håll lås AF)" },
  pixel: { label: "Google Pixel", mode: "Google Pixel • Astro- / Pro-läge", focus: "Oändligt (Berg-ikonen)" },
  android: { label: "Annan Android", mode: "Android • Pro- / Manuellt läge", focus: "Manuell ∞ (Oändligt)" },
};

const GUIDES = {
  milkyway: {
    tripod: {
      shutter: "15 sek (max 20 sek)",
      iso: "ISO 1600 – 3200",
      kelvin: "3900K",
      lens: "1x Huvudkamera (ljusstarkast)",
      tip: "Använd 2 sek timer så kameran inte skakar. Stäng av bildstabilisering (OIS) i Pro-läge på stativ.",
    },
    handheld: {
      shutter: "1/4 – 1/2 sek",
      iso: "ISO 6400 – 12800",
      kelvin: "3900K",
      lens: "1x Huvudkamera (ljusstarkast)",
      tip: "Vintergatan kräver stativ. Luta mobilen stadigt mot en sten, biltak eller ryggsäck.",
    },
  },
  aurora: {
    tripod: {
      shutter: "4 – 8 sek (snabbt norrsken: 2–4 sek)",
      iso: "ISO 800 – 1600",
      kelvin: "4000K",
      lens: "1x Huvudkamera eller 0.6x Ultravidvinkel",
      tip: "Dansar norrskenet snabbt? Korta slutartiden till 2–3 sek för skarpa gardiner.",
    },
    handheld: {
      shutter: "1/4 – 1/2 sek",
      iso: "ISO 3200 – 6400",
      kelvin: "4000K",
      lens: "1x Huvudkamera (ljusstarkast)",
      tip: "Håll armbågarna tätt mot kroppen och andas ut precis när du trycker av.",
    },
  },
  moon: {
    tripod: {
      shutter: "1/250 – 1/500 sek",
      iso: "ISO 100 – 200",
      kelvin: "4800K",
      lens: "3x eller 5x Teleobjektiv",
      tip: "Månen är starkt belyst av solen. Sänk exponeringen rejält tills kratrarna syns.",
    },
    handheld: {
      shutter: "1/500 – 1/1000 sek",
      iso: "ISO 200 – 400",
      kelvin: "4800K",
      lens: "3x eller 5x Teleobjektiv",
      tip: "Snabb slutartid ger knivskarp måne på fri hand.",
    },
  },
  bluehour: {
    tripod: {
      shutter: "1/2 – 4 sek",
      iso: "ISO 50 – 100",
      kelvin: "4500K – 5200K",
      lens: "1x Huvudkamera eller 0.6x Vidvinkel",
      tip: "Lågt ISO ger helt brusfria bilder med djupblå himmel.",
    },
    handheld: {
      shutter: "1/30 – 1/60 sek",
      iso: "ISO 400 – 800",
      kelvin: "4500K – 5200K",
      lens: "1x Huvudkamera",
      tip: "Optisk bildstabilisering klarar 1/30 sek galant på fri hand.",
    },
  },
  sport: {
    tripod: {
      shutter: "1/1000 – 1/2000 sek",
      iso: "ISO 400 – 1600 (Auto)",
      kelvin: "Auto (5200K dagsljus)",
      lens: "1x Huvudkamera eller 3x Tele",
      tip: "Följ motivet i en mjuk rörelse (panorering) och använd seriebildstagning (Burst).",
    },
    handheld: {
      shutter: "1/1000 – 1/2000 sek",
      iso: "ISO 400 – 3200 (Auto)",
      kelvin: "Auto (5200K dagsljus)",
      lens: "1x Huvudkamera (snabbast autofokus)",
      tip: "Håll inne avtryckaren för bildserie (Burst). I elljusspår eller kvällsljus kan ISO behöva höjas.",
    },
  },
  landscape: {
    tripod: {
      shutter: "1/15 – 1/2 sek",
      iso: "ISO 50 – 100",
      kelvin: "5200K – 5600K",
      lens: "0.6x Ultravidvinkel eller 1x Huvudkamera",
      tip: "Slå på rutnät (3x3) i kameran så horisonten blir spikrak och placera något intressant i förgrunden.",
    },
    handheld: {
      shutter: "1/125 – 1/500 sek",
      iso: "ISO 50 – 100",
      kelvin: "5200K – 5600K",
      lens: "1x Huvudkamera (skarpast i kanterna)",
      tip: "Använd 1x-linsen för maximal detaljskärpa och slå på rutnät för rak horisont.",
    },
  },
};

export default function CameraGuide({ moonIllumination }) {
  const [phone, setPhone] = useState("s25");
  const [motive, setMotive] = useState("aurora");
  const [stability, setStability] = useState("tripod");

  const phoneInfo = PHONES[phone];
  const guide = GUIDES[motive][stability];
  const focusText =
    motive === "sport" || motive === "landscape" || motive === "bluehour"
      ? "Autofokus (AF-C / Tryck på motivet)"
      : phoneInfo.focus;

  const moonWarning =
    typeof moonIllumination === "number" &&
    moonIllumination > 40 &&
    (motive === "milkyway" || motive === "aurora");

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-red-950/30 border border-red-900/50 text-xs text-red-400">
        Mörkrött nattläge aktivt för att bevara ditt mörkerseende.
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-red-500/70">
          1. Välj mobil
        </div>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(PHONES).map(([key, item]) => (
            <button
              key={key}
              onClick={() => setPhone(key)}
              className={
                phone === key
                  ? "p-3 rounded-xl border text-left text-xs font-semibold bg-red-950 border-red-500 text-red-200"
                  : "p-3 rounded-xl border text-left text-xs font-semibold bg-neutral-950 border-red-950 text-red-500/70"
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-red-500/70">
          2. Välj motiv
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "milkyway", label: "Vintergatan & Stjärnor" },
            { key: "aurora", label: "Norrsken" },
            { key: "moon", label: "Måne" },
            { key: "bluehour", label: "Blå timmen" },
            { key: "sport", label: "Sport & Rörelse" },
            { key: "landscape", label: "Landskap" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setMotive(item.key)}
              className={
                motive === item.key
                  ? "p-3.5 rounded-xl border text-left text-sm font-semibold bg-red-950 border-red-500 text-red-200"
                  : "p-3.5 rounded-xl border text-left text-sm font-semibold bg-neutral-950 border-red-950 text-red-500/70"
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-red-500/70">
          3. Stabilitet
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "tripod", label: "Tripod / Stativ" },
            { key: "handheld", label: "Handhållet" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setStability(item.key)}
              className={
                stability === item.key
                  ? "p-3.5 rounded-xl border text-center text-sm font-semibold bg-red-950 border-red-500 text-red-200"
                  : "p-3.5 rounded-xl border text-center text-sm font-semibold bg-neutral-950 border-red-950 text-red-500/70"
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {moonWarning && (
        <div className="p-3.5 rounded-2xl bg-red-950/60 border border-red-500/70 text-xs text-red-200 space-y-1">
          <div className="font-bold">⚠️ Starkt månljus ({moonIllumination} % upplyst)</div>
          <p className="text-red-300/90">
            Månljuset lyser upp himlen kraftigt just nu. Halvera ISO (t.ex. från 1600 till 800) eller
            korta slutartiden så himlen inte blir utfrätt.
          </p>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-neutral-950 border border-red-900/60 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-red-500/70">
          {phoneInfo.mode}
        </div>
        <div className="divide-y divide-red-950 text-sm">
          <div className="py-2.5 flex justify-between gap-4">
            <span className="text-red-500/70">Slutartid (Speed)</span>
            <span className="font-bold text-red-200 text-right">{guide.shutter}</span>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <span className="text-red-500/70">ISO</span>
            <span className="font-bold text-red-200 text-right">{guide.iso}</span>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <span className="text-red-500/70">Fokus (Focus)</span>
            <span className="font-bold text-red-200 text-right">{focusText}</span>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <span className="text-red-500/70">Vitbalans (WB)</span>
            <span className="font-bold text-red-200 text-right">{guide.kelvin}</span>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <span className="text-red-500/70">Objektiv</span>
            <span className="font-bold text-red-200 text-right">{guide.lens}</span>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-red-950/30 border border-red-900/40 text-xs text-red-300">
          💡 <strong>Tips:</strong> {guide.tip}
        </div>
      </div>
    </div>
  );
}
