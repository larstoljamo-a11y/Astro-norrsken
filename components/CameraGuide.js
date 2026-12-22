"use client";

import { useState, useEffect } from "react";

const PHONES = {
  s25: { label: "Samsung S25 / Galaxy", mode: "Samsung S25 • Expert RAW / Pro-läge", focus: "MF längst till höger, 1.00 (oändligt)" },
  iphone: { label: "iPhone", mode: "iPhone • Nattläge / ProRAW", focus: "Oändligt (tryck & håll lås AF)" },
  pixel: { label: "Google Pixel", mode: "Google Pixel • Astro- / Pro-läge", focus: "Oändligt (Berg-ikonen)" },
  android: { label: "Annan Android", mode: "Android • Pro- / Manuellt läge", focus: "Manuell ∞ (Oändligt)" },
};

const GUIDES = {
  milkyway: {
    tripod: { shutter: "15 sek (max 20 sek)", iso: "ISO 1600 – 3200", kelvin: "3900K", lens: "1x Huvudkamera (ljusstarkast)", tip: "Använd 2 sek timer så kameran inte skakar. Stäng av bildstabilisering (OIS) i Pro-läge på stativ." },
    handheld: { shutter: "1/4 – 1/2 sek", iso: "ISO 6400 – 12800", kelvin: "3900K", lens: "1x Huvudkamera (ljusstarkast)", tip: "Vintergatan kräver stativ. Luta mobilen stadigt mot en sten, biltak eller ryggsäck." },
  },
  aurora: {
    tripod: { shutter: "4 – 8 sek (snabbt norrsken: 2–4 sek)", iso: "ISO 800 – 1600", kelvin: "4000K", lens: "1x Huvudkamera eller 0.6x Ultravidvinkel", tip: "Dansar norrskenet snabbt? Korta slutartiden till 2–3 sek för skarpa gardiner." },
    handheld: { shutter: "1/4 – 1/2 sek", iso: "ISO 3200 – 6400", kelvin: "4000K", lens: "1x Huvudkamera (ljusstarkast)", tip: "Håll armbågarna tätt mot kroppen och andas ut precis när du trycker av." },
  },
  aurorascan: {
    tripod: { shutter: "1/2 – 1 sek", iso: "ISO 3200 – 6400", kelvin: "4000K", lens: "1x Huvudkamera eller 0.6x Ultravidvinkel", tip: "Svep långsamt över himlen och titta på skärmen — kameran ser svagt norrsken innan ögat gör det." },
    handheld: { shutter: "1/2 – 1 sek", iso: "ISO 3200 – 6400", kelvin: "4000K", lens: "1x Huvudkamera eller 0.6x Ultravidvinkel", tip: "Håll mobilen stadigt med båda händerna och svep långsamt. Ser du grönt på skärmen finns det norrsken." },
  },
  moon: {
    tripod: { shutter: "1/250 – 1/500 sek", iso: "ISO 100 – 200", kelvin: "4800K", lens: "Teleobjektiv först (S25: 3x), zooma sen", tip: "Månen är starkt belyst av solen. Sänk exponeringen rejält tills kratrarna syns. Använd timer 5–10 sek på stativ så det hinner sluta darra." },
    handheld: { shutter: "1/500 – 1/1000 sek", iso: "ISO 200 – 400", kelvin: "4800K", lens: "Teleobjektiv först (S25: 3x), zooma sen", tip: "Snabb slutartid ger knivskarp måne på fri hand." },
  },
  bluehour: {
    tripod: { shutter: "1/2 – 4 sek", iso: "ISO 50 – 100", kelvin: "4500K – 5200K", lens: "1x Huvudkamera eller 0.6x Vidvinkel", tip: "Lågt ISO ger helt brusfria bilder med djupblå himmel." },
    handheld: { shutter: "1/30 – 1/60 sek", iso: "ISO 400 – 800", kelvin: "4500K – 5200K", lens: "1x Huvudkamera", tip: "Optisk bildstabilisering klarar 1/30 sek galant på fri hand." },
  },
  sport: {
    tripod: { shutter: "1/1000 – 1/2000 sek", iso: "ISO 400 – 1600 (Auto)", kelvin: "Auto (5200K dagsljus)", lens: "1x Huvudkamera eller 3x Tele", tip: "Följ motivet i en mjuk rörelse (panorering) och använd seriebildstagning (Burst)." },
    handheld: { shutter: "1/1000 – 1/2000 sek", iso: "ISO 400 – 3200 (Auto)", kelvin: "Auto (5200K dagsljus)", lens: "1x Huvudkamera (snabbast autofokus)", tip: "Håll inne avtryckaren för bildserie (Burst). I elljusspår eller kvällsljus kan ISO behöva höjas." },
  },
  landscape: {
    tripod: { shutter: "1/15 – 1/2 sek", iso: "ISO 50 – 100", kelvin: "5200K – 5600K", lens: "0.6x Ultravidvinkel eller 1x Huvudkamera", tip: "Slå på rutnät (3x3) i kameran så horisonten blir spikrak och placera något intressant i förgrunden." },
    handheld: { shutter: "1/125 – 1/500 sek", iso: "ISO 50 – 100", kelvin: "5200K – 5600K", lens: "1x Huvudkamera (skarpast i kanterna)", tip: "Använd 1x-linsen för maximal detaljskärpa och slå på rutnät för rak horisont." },
  },
  lightpainting: {
    tripod: { shutter: "10 – 20 sek", iso: "ISO 100 – 400", kelvin: "4500K", lens: "1x Huvudkamera", tip: "Klä dig mörkt så du själv knappt syns. Rita i ett svep med ficklampan mot kameran — stannar du blir det en ljusklump." },
    handheld: { shutter: "5 – 10 sek", iso: "ISO 100 – 400", kelvin: "4500K", lens: "1x Huvudkamera", tip: "Mobilen måste stå helt stilla. Luta den mot en ryggsäck, sten eller biltak och använd timer." },
  },
};

export default function CameraGuide({ moonIllumination, redMode, onToggleRedMode }) {
  const [phone, setPhone] = useState("s25");
  const [motive, setMotive] = useState("aurora");
  const [stability, setStability] = useState("tripod");
  const [localRed, setLocalRed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("astro_red_mode");
    if (saved === "true") setLocalRed(true);
  }, []);

  const isRed = typeof redMode === "boolean" ? redMode : localRed;

  const toggleMode = () => {
    const next = !isRed;
    setLocalRed(next);
    localStorage.setItem("astro_red_mode", String(next));
    if (onToggleRedMode) onToggleRedMode(next);
  };

  const phoneInfo = PHONES[phone];
  const guide = GUIDES[motive][stability];
  const focusText = motive === "lightpainting" ? "Manuell på platsen där du ritar" : motive === "sport" || motive === "landscape" || motive === "bluehour" ? "Autofokus (AF-C / Tryck på motivet)" : phoneInfo.focus;
  const moonWarning = typeof moonIllumination === "number" && moonIllumination > 40 && (motive === "milkyway" || motive === "aurora" || motive === "aurorascan");
  return (
    <div className="space-y-4">
      <div className={isRed ? "p-3.5 rounded-xl bg-red-950/30 border border-red-900/50 flex items-center justify-between gap-3" : "p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"}>
        <div className={isRed ? "text-xs text-red-400" : "text-xs text-slate-300"}>
          {isRed ? "Mörkrött nattläge aktivt (bevarar mörkerseende)" : "Standardläge (tydlig läsbarhet)"}
        </div>
        <button onClick={toggleMode} className={isRed ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-red-900 text-red-100 border border-red-600 shrink-0" : "px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-white border border-slate-700 hover:border-red-500 shrink-0"}>
          {isRed ? "Nattläge: PÅ" : "Nattläge: AV"}
        </button>
      </div>

      <div className="space-y-2">
        <div className={isRed ? "text-xs font-semibold uppercase tracking-wider text-red-500/70" : "text-xs font-semibold uppercase tracking-wider text-slate-400"}>1. Välj mobil</div>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(PHONES).map(([key, item]) => (
            <button key={key} onClick={() => setPhone(key)} className={phone === key ? (isRed ? "p-3 rounded-xl border text-left text-xs font-semibold bg-red-950 border-red-500 text-red-200" : "p-3 rounded-xl border text-left text-xs font-semibold bg-emerald-950/60 border-emerald-500 text-white") : (isRed ? "p-3 rounded-xl border text-left text-xs font-semibold bg-neutral-950 border-red-950 text-red-500/70" : "p-3 rounded-xl border text-left text-xs font-semibold bg-slate-900 border-slate-800 text-slate-400 hover:text-white")}>{item.label}</button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className={isRed ? "text-xs font-semibold uppercase tracking-wider text-red-500/70" : "text-xs font-semibold uppercase tracking-wider text-slate-400"}>2. Välj motiv</div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "milkyway", label: "Vintergatan & Stjärnor" },
            { key: "aurora", label: "Norrsken" },
            { key: "aurorascan", label: "Aurora scanning" },
            { key: "moon", label: "Måne" },
            { key: "bluehour", label: "Blå timmen" },
            { key: "sport", label: "Sport & Rörelse" },
            { key: "landscape", label: "Landskap" },
            { key: "lightpainting", label: "Ljusmålning" },
          ].map((item) => (
            <button key={item.key} onClick={() => setMotive(item.key)} className={motive === item.key ? (isRed ? "p-3.5 rounded-xl border text-left text-sm font-semibold bg-red-950 border-red-500 text-red-200" : "p-3.5 rounded-xl border text-left text-sm font-semibold bg-emerald-950/60 border-emerald-500 text-white") : (isRed ? "p-3.5 rounded-xl border text-left text-sm font-semibold bg-neutral-950 border-red-950 text-red-500/70" : "p-3.5 rounded-xl border text-left text-sm font-semibold bg-slate-900 border-slate-800 text-slate-400 hover:text-white")}>{item.label}</button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className={isRed ? "text-xs font-semibold uppercase tracking-wider text-red-500/70" : "text-xs font-semibold uppercase tracking-wider text-slate-400"}>3. Stabilitet</div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "tripod", label: "Tripod / Stativ" },
            { key: "handheld", label: "Handhållet" },
          ].map((item) => (
            <button key={item.key} onClick={() => setStability(item.key)} className={stability === item.key ? (isRed ? "p-3.5 rounded-xl border text-center text-sm font-semibold bg-red-950 border-red-500 text-red-200" : "p-3.5 rounded-xl border text-center text-sm font-semibold bg-emerald-950/60 border-emerald-500 text-white") : (isRed ? "p-3.5 rounded-xl border text-center text-sm font-semibold bg-neutral-950 border-red-950 text-red-500/70" : "p-3.5 rounded-xl border text-center text-sm font-semibold bg-slate-900 border-slate-800 text-slate-400 hover:text-white")}>{item.label}</button>
          ))}
        </div>
      </div>

      {moonWarning && (
        <div className={isRed ? "p-3.5 rounded-2xl bg-red-950/60 border border-red-500/70 text-xs text-red-200 space-y-1" : "p-3.5 rounded-2xl bg-amber-950/50 border border-amber-500/60 text-xs text-amber-200 space-y-1"}>
          <div className="font-bold">⚠️ Starkt månljus ({moonIllumination} % upplyst)</div>
          <p className={isRed ? "text-red-300/90" : "text-amber-300/90"}>Månljuset lyser upp himlen kraftigt just nu. Halvera ISO (t.ex. från 1600 till 800) eller korta slutartiden så himlen inte blir utfrätt.</p>
        </div>
      )}

      <div className={isRed ? "p-4 rounded-2xl bg-neutral-950 border border-red-900/60 space-y-3" : "p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3"}>
        <div className={isRed ? "text-xs font-semibold uppercase tracking-wider text-red-500/70" : "text-xs font-semibold uppercase tracking-wider text-slate-400"}>{phoneInfo.mode}</div>
        <div className={isRed ? "divide-y divide-red-950 text-sm" : "divide-y divide-slate-800 text-sm"}>
          <div className="py-2.5 flex justify-between gap-4"><span className={isRed ? "text-red-500/70" : "text-slate-400"}>Slutartid (Speed)</span><span className={isRed ? "font-bold text-red-200 text-right" : "font-bold text-white text-right"}>{guide.shutter}</span></div>
          <div className="py-2.5 flex justify-between gap-4"><span className={isRed ? "text-red-500/70" : "text-slate-400"}>ISO</span><span className={isRed ? "font-bold text-red-200 text-right" : "font-bold text-white text-right"}>{guide.iso}</span></div>
          <div className="py-2.5 flex justify-between gap-4"><span className={isRed ? "text-red-500/70" : "text-slate-400"}>Fokus (Focus)</span><span className={isRed ? "font-bold text-red-200 text-right" : "font-bold text-white text-right"}>{focusText}</span></div>
          <div className="py-2.5 flex justify-between gap-4"><span className={isRed ? "text-red-500/70" : "text-slate-400"}>Vitbalans (WB)</span><span className={isRed ? "font-bold text-red-200 text-right" : "font-bold text-white text-right"}>{guide.kelvin}</span></div>
          <div className="py-2.5 flex justify-between gap-4"><span className={isRed ? "text-red-500/70" : "text-slate-400"}>Objektiv</span><span className={isRed ? "font-bold text-red-200 text-right" : "font-bold text-white text-right"}>{guide.lens}</span></div>
        </div>
        <div className={isRed ? "p-3 rounded-xl bg-red-950/30 border border-red-900/40 text-xs text-red-300" : "p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300"}>
          💡 <strong>Tips:</strong> {guide.tip}
        </div>

        {motive === "moon" && (
          <div className={isRed ? "p-3 rounded-xl bg-red-950/30 border border-red-900/40 text-xs text-red-300 space-y-2" : "p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2"}>
            <div className="font-bold">🌙 Så slipper månen bli en vit lampa</div>
            <ol className="space-y-1.5 list-decimal list-inside">
              <li>Välj teleobjektivet först (S25: 3x) och zooma sedan. Nypzoom från 1x är bara digital beskärning.</li>
              <li>Tryck på S och ISO i raden nere och ställ dem manuellt (gula värden). Annars står de på auto och ändrar sig själva.</li>
              <li>Fokus: tryck på AF så det blir MF och dra reglaget längst till höger, till 1.00. Det är oändligt — det finns ingen bergssymbol att leta efter.</li>
              <li>Använd inte Expert RAWs astro-läge till månen. Det är gjort för stjärnor med lång exponering, så månen bränns ut.</li>
            </ol>
          </div>
        )}
        {motive === "aurorascan" && (
          <div className={isRed ? "p-3 rounded-xl bg-red-950/30 border border-red-900/40 text-xs text-red-300 space-y-2" : "p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2"}>
            <div className="font-bold">🔭 Aurora scanning — finns det norrsken?</div>
            <p>Det här läget är till för att se direkt på skärmen om det finns norrsken. Kameran samlar mer ljus än ögat, så svagt grönt syns på skärmen innan du ser det själv. Svep långsamt över himlen, särskilt mot norr.</p>
            <p>Det går att fota i det här läget också, men bilden blir bättre med <strong>Norrsken</strong>-knappen — längre slutartid och lägre ISO ger skarpare gardiner och mindre brus. Scanning svarar på ”finns det?”, Norrsken på ”hur bra kan det bli?”.</p>
          </div>
        )}
        {motive === "lightpainting" && (
          <div className={isRed ? "p-3 rounded-xl bg-red-950/30 border border-red-900/40 text-xs text-red-300 space-y-2" : "p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2"}>
            <div className="font-bold">🔦 Så gör du ett hjärta</div>
            <ol className="space-y-1.5 list-decimal list-inside">
              <li>Klä dig mörkt och ta en ficklampa.</li>
              <li>Ställ mobilen på stativ, sätt timer på 5–10 sek och ställ in värdena ovan.</li>
              <li>Ställ dig framför kameran och rita ett hjärta i ett svep, med lampan mot kameran.</li>
              <li>Stanna inte mitt i — då blir det en ljusklump där lampan stod still.</li>
            </ol>
            <details>
              <summary className="font-semibold cursor-pointer select-none">Mer avancerat</summary>
              <ul className="pt-2 space-y-1.5 list-disc list-inside">
                <li>Färgad lampa eller färgad plast framför lampan ger färgade streck.</li>
                <li>Rita bakom en person så blir personen en mörk siluett mot ljuset.</li>
                <li>Ska du skriva text måste du skriva baklänges — kameran ser dig framifrån, så texten blir annars spegelvänd. Ett hjärta klarar sig ändå, det ser likadant ut från båda hållen.</li>
              </ul>
            </details>
          </div>
        )}
        <div className={isRed ? "mt-2 p-3.5 rounded-xl border border-red-600/70 bg-red-900/40 text-red-100 text-sm text-center space-y-1" : "mt-2 p-3.5 rounded-xl border border-emerald-500/60 bg-emerald-950/40 text-white text-sm text-center space-y-1"}>
          <div className="font-bold">📷 Ta bilden i {phone === "s25" ? "Expert RAW eller Pro-läget" : phone === "iphone" ? "Kameran" : "Pro-läget i Kameran"}</div>
          <div className={isRed ? "text-xs text-red-300/90" : "text-xs text-slate-300"}>Guiden ger siffrorna — öppna kameraappen själv och ställ in dem där, så sparas bilden i albumet.</div>
        </div>
   <details className={isRed ? "mt-2 rounded-xl bg-red-950/20 border border-red-900/40 text-xs text-red-300/90" : "mt-2 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300"}>
          <summary className={isRed ? "p-3 font-semibold text-red-300 cursor-pointer select-none" : "p-3 font-semibold text-slate-300 cursor-pointer select-none"}>
            Tips: delad skärm
          </summary>
          <ol className={isRed ? "px-3 pb-3 pt-2 space-y-1.5 list-decimal list-inside text-red-300/80 border-t border-red-900/30" : "px-3 pb-3 pt-2 space-y-1.5 list-decimal list-inside text-slate-400 border-t border-slate-800/80"}>
            <li>Öppna guiden och Kameran/Expert RAW så båda ligger i appväxlaren (tre strecken längst ner).</li>
            <li>Tryck på tre strecken, tryck på Astro-ikonen överst på kortet och välj Öppna i delad skärmvy. Välj Kameran för andra halvan.</li>
            <li>Ställ in slutartid, ISO, fokus och Kelvin i lugn och ro. Stäng delningen genom att dra linjen mellan apparna hela vägen till kanten, så kameran blir helskärm igen när du fotar.</li>
          </ol>
        </details>
        <details className={isRed ? "mt-2 rounded-xl bg-red-950/20 border border-red-900/40 text-xs text-red-300/90" : "mt-2 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300"}>
          <summary className={isRed ? "p-3 font-semibold text-red-300 cursor-pointer select-none" : "p-3 font-semibold text-slate-300 cursor-pointer select-none"}>
            Var hamnar bilderna?
          </summary>
          <ul className={isRed ? "px-3 pb-3 pt-2 space-y-1.5 list-disc list-inside text-red-300/80 border-t border-red-900/30" : "px-3 pb-3 pt-2 space-y-1.5 list-disc list-inside text-slate-400 border-t border-slate-800/80"}>
            <li>Expert RAW är en egen Samsung-app — har du den inte, ladda ner den gratis från Galaxy Store, eller använd Pro-läget i vanliga Kameran i stället. Inställningarna i guiden funkar i båda.</li>
            <li>Expert RAW sparar i ett eget album. Öppna Galleriet och sök ”Expert”, eller titta under Album.</li>
            <li>Vanliga Kameran/Pro-läget sparar i Kamera-albumet, sorterat på senaste.</li>
            <li>Syns bilden inte alls kan den vara sparad som bara RAW (.dng). Öppna Mina filer och sök ”dng”.</li>
            <li>Dela vidare gör du från bilden i galleriet: öppna bilden och tryck på dela-knappen.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
     

