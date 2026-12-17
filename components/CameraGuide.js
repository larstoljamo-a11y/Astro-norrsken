
"use client";

import { useState } from "react";

const GUIDES = {
  milkyway: {
    tripod: {
      shutter: "15 sek (max 20 sek)",
      iso: "ISO 1600 – 3200",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "3900K",
      lens: "1x Huvudkamera (23mm f/1.7)",
      tip: "Använd 2 sek timer eller S-Pen. Stäng av OIS i Pro-läge på stativ.",
    },
    handheld: {
      shutter: "1/4 – 1/2 sek",
      iso: "ISO 6400 – 12800",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "3900K",
      lens: "1x Huvudkamera (23mm f/1.7)",
      tip: "Vintergatan kräver stativ. Luta mobilen stadigt mot en sten eller biltak.",
    },
  },
  aurora: {
    tripod: {
      shutter: "4 – 8 sek (snabbt norrsken: 2–4 sek)",
      iso: "ISO 800 – 1600",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "4000K",
      lens: "1x Huvudkamera eller 0.6x Ultravidvinkel",
      tip: "Dansar norrskenet snabbt? Korta slutartiden till 2–3 sek för skarpa gardiner.",
    },
    handheld: {
      shutter: "1/4 – 1/2 sek",
      iso: "ISO 3200 – 6400",
      focus: "Manuell 0.8 (Oändligt)",
      kelvin: "4000K",
      lens: "1x Huvudkamera (ljusstarkast)",
      tip: "Håll armbågarna tätt mot kroppen och andas ut precis när du trycker av.",
    },
  },
  moon: {
    tripod: {
      shutter: "1/250 – 1/500 sek",
      iso: "ISO 100 – 200",
      focus: "Manuell 0.8 – 1.0 (Oändligt)",
      kelvin: "4800K",
      lens: "3x eller 5x Teleobjektiv",
      tip: "Månen är starkt belyst av solen. Sänk exponeringen rejält tills kratrarna syns.",
    },
    handheld: {
      shutter: "1/500 – 1/1000 sek",
      iso: "ISO 200 – 400",
      focus: "Autofokus (tryck på månen) eller 0.8",
      kelvin: "4800K",
      lens: "3x eller 5x Teleobjektiv",
      tip: "Snabb slutartid ger knivskarp måne på fri hand.",
    },
  },
  bluehour: {
    tripod: {
      shutter: "1/2 – 4 sek",
      iso: "ISO 50 – 100",
      focus: "Autofokus på förgrunden",
      kelvin: "4500K – 5200K",
      lens: "1x Huvudkamera eller 0.6x Vidvinkel",
      tip: "Lågt ISO ger helt brusfria bilder med djupblå himmel.",
    },
    handheld: {
      shutter: "1/30 – 1/60 sek",
      iso: "ISO 400 – 800",
      focus: "Autofokus",
      kelvin: "4500K – 5200K",
      lens: "1x Huvudkamera",
      tip: "S25:ans bildstabilisering klarar 1/30 sek galant på fri hand.",
    },
  },
};

export default function CameraGuide({ moonIllumination }) {
  const [motive, setMotive] = useState("aurora");
  const [stability, setStability] = useState("tripod");

  const guide = GUIDES[motive][stability];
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
          1. Välj motiv
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "milkyway", label: "Vintergatan & Stjärnor" },
            { key: "aurora", label: "Norrsken" },
            { key: "moon", label: "Måne" },
            { key: "bluehour", label: "Blå timmen" },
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
          2. Stabilitet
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
          Samsung S25 • Expert RAW / Pro-läge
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
            <span className="font-bold text-red-200 text-right">{guide.focus}</span>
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
